/**
 * @fileoverview Rule to enforce consistent code style.
 * @author lumir(lumirlumir)
 */

/*
 * Note on autofix and suggestion safety:
 * - Converting `fence-backtick` to `fence-tilde` is safe.
 * - Converting `fence-backtick` to `indent` is not safe, as `lang` and `meta` information would be lost.
 * - Converting `fence-tilde` to `fence-backtick` is safe.
 * - Converting `fence-tilde` to `indent` is not safe, as `lang` and `meta` information would be lost.
 * - Converting `indent` to `fence-backtick` is safe.
 * - Converting `indent` to `fence-tilde` is safe.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import {
  CODE_STYLE,
  getCodeStyle,
  getNewline,
  isBlankLine,
  type CodeStyle,
} from '../core/utils/index.js';
import { URL_RULE_DOCS, lineEndingRegex } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `consistent-code-style` rule.
 */
type RuleOptions = [
  {
    /**
     * When `style` is set to `'consistent'`, the rule enforces that all code blocks in the document use the same style as the first one encountered.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-code-style#style
     * @default 'consistent'
     */
    style: (typeof EXTENDED_CODE_STYLE)[number];
    /**
     * Require a specific number of blank lines above each fenced code block.
     * @deprecated Use `above` with `selector: 'code'` in `md/require-blank-line-around`.
     * This option will be removed in either the v0.35.0 or v1.0.0 release.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-code-style#blanklineabove
     * @default false
     */
    blankLineAbove: number | false;
    /**
     * Require a specific number of blank lines below each fenced code block.
     * @deprecated Use `below` with `selector: 'code'` in `md/require-blank-line-around`.
     * This option will be removed in either the v0.35.0 or v1.0.0 release.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-code-style#blanklinebelow
     * @default false
     */
    blankLineBelow: number | false;
  },
];
type MessageIds = 'style' | 'suggestFenceToIndent' | 'blankLineAbove' | 'blankLineBelow';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const EXTENDED_CODE_STYLE = ['consistent', ...CODE_STYLE] as const;
let hasWarnedAboutBlankLines = false;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce consistent code style',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('consistent-code-style'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'code',

    hasSuggestions: true,

    schema: [
      {
        type: 'object',
        properties: {
          style: {
            enum: EXTENDED_CODE_STYLE,
          },
          blankLineAbove: {
            deprecated: true,
            oneOf: [
              {
                enum: [false],
              },
              {
                type: 'integer',
                minimum: 1,
              },
            ],
          },
          blankLineBelow: {
            deprecated: true,
            oneOf: [
              {
                enum: [false],
              },
              {
                type: 'integer',
                minimum: 1,
              },
            ],
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        style: 'consistent',
        blankLineAbove: false,
        blankLineBelow: false,
      },
    ],

    messages: {
      style: 'Code style should be `{{ style }}`.',
      suggestFenceToIndent:
        'Convert to an indented code block and remove the language and metadata.',
      blankLineAbove:
        'Code should be surrounded by {{ blankLineAbove }} blank line(s) above.',
      blankLineBelow:
        'Code should be surrounded by {{ blankLineBelow }} blank line(s) below.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const { lines } = sourceCode;
    const [{ style, blankLineAbove, blankLineBelow }] = context.options;
    const newline = getNewline(context.settings);

    if (
      !hasWarnedAboutBlankLines &&
      (blankLineAbove !== false || blankLineBelow !== false)
    ) {
      hasWarnedAboutBlankLines = true;
      // eslint-disable-next-line no-console -- ESLint only supports deprecating entire rules.
      console.warn(
        "The `blankLineAbove` and `blankLineBelow` options of `md/consistent-code-style` are deprecated. Use `above` and `below` with `selector: 'code'` in `md/require-blank-line-around` instead. This option will be removed in either the v0.35.0 or v1.0.0 release.",
      );
    }

    let codeStyle: CodeStyle | null = style === 'consistent' ? null : style;
    let blockquoteDepth = -1; // NOTE: Depth `0` is the first blockquote level, which is the top level.

    return {
      blockquote() {
        // When entering a `blockquote` node, increase the depth.
        blockquoteDepth++;
      },

      code(node) {
        // ------------------------------------------------------------------------
        // 1. Check code style consistency.
        // ------------------------------------------------------------------------

        const { start, end } = sourceCode.getLoc(node);
        const [nodeStartOffset, nodeEndOffset] = sourceCode.getRange(node);
        const currentCodeFenceChar = sourceCode.text[nodeStartOffset];
        const currentCodeStyle = getCodeStyle(currentCodeFenceChar);
        const nodeStartLineIndex = start.line - 1;
        const nodeEndLineIndex = end.line - 1;
        const nodeStartLineText = lines[nodeStartLineIndex];
        const nodeEndLineText = lines[nodeEndLineIndex];
        const leadingCodeFenceLoc = {
          start,
          end: {
            line: start.line,
            column: (() => {
              if (currentCodeStyle === 'indent') {
                return nodeStartLineText.length + 1;
              }

              let { column } = start;

              while (nodeStartLineText[column - 1] === currentCodeFenceChar) {
                column++;
              }

              return column;
            })(),
          },
        } as const;

        if (codeStyle === null) {
          codeStyle = currentCodeStyle;
        }

        if (codeStyle !== currentCodeStyle) {
          context.report({
            loc: leadingCodeFenceLoc,

            messageId: 'style',

            data: {
              style: codeStyle,
            },

            /*
             * We intentionally limit autofixes to the safest cases,
             * even if this means skipping some valid conversions.
             */
            *fix(fixer) {
              if (codeStyle === 'indent') return;

              const targetCodeFenceChar = codeStyle === 'fence-backtick' ? '`' : '~';

              if (currentCodeStyle === 'indent') {
                /*
                 * At this point, only the following code style conversions are possible:
                 * - Converting `indent` to `fence-backtick`.
                 * - Converting `indent` to `fence-tilde`.
                 */

                const codeLines = node.value.split(lineEndingRegex);

                /*
                 * Only convert indented code to fenced code if all four conditions hold.
                 * 1. The block is at the top level.
                 * 2. The source and parsed code have the same number of lines.
                 * 3. Each source line matches the corresponding parsed line prefixed with four spaces.
                 * 4. The target fence character is absent from the entire code block.
                 */
                if (
                  sourceCode.getParent(node)?.type !== 'root' ||
                  codeLines.length !== end.line - start.line + 1 ||
                  codeLines.some(
                    (line, i) => lines[nodeStartLineIndex + i] !== `    ${line}`,
                  ) ||
                  node.value.includes(targetCodeFenceChar)
                ) {
                  return;
                }

                const fence = targetCodeFenceChar.repeat(3);

                yield fixer.replaceText(
                  node,
                  `${fence}${newline}${node.value}${newline}${fence}`,
                );
              } else {
                /*
                 * At this point, only the following code style conversions are possible:
                 * - Converting `fence-backtick` to `fence-tilde`.
                 * - Converting `fence-tilde` to `fence-backtick`.
                 */

                const codeFenceLength = leadingCodeFenceLoc.end.column - start.column;

                /*
                 * Only switch between backtick and tilde fences if all three conditions hold.
                 * 1. The block is at the top level and starts in the first column.
                 * 2. The closing line contains only the same fence as the opener (character and length).
                 * 3. The target character is absent from the entire block, including the info string.
                 */
                if (
                  sourceCode.getParent(node)?.type !== 'root' ||
                  start.column !== 1 ||
                  start.line === end.line ||
                  nodeEndLineText !== currentCodeFenceChar.repeat(codeFenceLength) ||
                  sourceCode.getText(node).includes(targetCodeFenceChar)
                ) {
                  return;
                }

                const targetCodeFence = targetCodeFenceChar.repeat(codeFenceLength);

                yield fixer.replaceTextRange(
                  [nodeStartOffset, nodeStartOffset + codeFenceLength],
                  targetCodeFence,
                );

                yield fixer.replaceTextRange(
                  [nodeEndOffset - codeFenceLength, nodeEndOffset],
                  targetCodeFence,
                );
              }
            },

            suggest: [
              {
                messageId: 'suggestFenceToIndent',

                fix(fixer) {
                  if (codeStyle !== 'indent' || !node.lang || !node.meta) return null;

                  const codeFenceLength = leadingCodeFenceLoc.end.column - start.column;
                  const codeLines = node.value.split(lineEndingRegex);

                  // Only convert a block that starts the document and is followed by empty lines or EOF.
                  if (
                    nodeStartOffset !== 0 ||
                    lines.slice(end.line).some(Boolean) ||
                    nodeEndLineText !== currentCodeFenceChar.repeat(codeFenceLength) ||
                    codeLines.some(
                      (line, i) => isBlankLine(line) || lines[start.line + i] !== line,
                    )
                  ) {
                    return null;
                  }

                  const indented = node.value.replace(/^|\r\n|[\r\n]/gu, '$&    ');
                  return fixer.replaceText(node, indented);
                },
              },
            ],
          });
        }

        // ------------------------------------------------------------------------
        // 2. Check blank lines above the code block.
        // ------------------------------------------------------------------------

        // `markdownlint` doesn't check blank lines above indented code blocks, so we skip this check for the `indent` style.
        if (blankLineAbove !== false && currentCodeStyle !== 'indent') {
          for (
            let i = nodeStartLineIndex - 1; // Start checking from the line above the code block.
            i >= nodeStartLineIndex - blankLineAbove; // Check up to the specified number of blank lines.
            i-- // Move upwards through the lines.
          ) {
            const line = lines[i];

            // If the line is `undefined`, it means we've reached the beginning of the file.
            if (line === undefined) {
              break;
            }

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            context.report({
              loc: leadingCodeFenceLoc,

              messageId: 'blankLineAbove',

              data: {
                blankLineAbove,
              },
            });

            // No need to check further once we've found a non-blank line.
            break;
          }
        }

        // ------------------------------------------------------------------------
        // 3. Check blank lines below the code block.
        // ------------------------------------------------------------------------

        // `markdownlint` doesn't check blank lines below indented code blocks, so we skip this check for the `indent` style.
        if (blankLineBelow !== false && currentCodeStyle !== 'indent') {
          for (
            let i = nodeEndLineIndex + 1; // Start checking from the line below the code block.
            i <= nodeEndLineIndex + blankLineBelow; // Check up to the specified number of blank lines.
            i++ // Move downwards through the lines.
          ) {
            const line = lines[i];

            // If the line is `undefined`, it means we've reached the end of the file.
            if (line === undefined) {
              break;
            }

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            context.report({
              // Report the last line of the code block, as highlighting only the trailing
              // code fence characters involves many edge cases that cannot be handled reliably.
              loc: {
                start: {
                  line: end.line,
                  column: 1,
                },
                end: {
                  line: end.line,
                  column: nodeEndLineText.length + 1,
                },
              },

              messageId: 'blankLineBelow',

              data: {
                blankLineBelow,
              },
            });

            // No need to check further once we've found a non-blank line.
            break;
          }
        }
      },

      'blockquote:exit'() {
        // When exiting a `blockquote` node, decrease the depth.
        blockquoteDepth--;
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
