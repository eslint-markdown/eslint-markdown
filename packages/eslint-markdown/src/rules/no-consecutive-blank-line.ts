/**
 * @fileoverview Rule to disallow consecutive blank lines.
 * @author lumir(lumirlumir)
 * @see https://github.com/DavidAnson/markdownlint/blob/main/lib/md012.mjs
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { isBlankLine, SkipRanges } from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-consecutive-blank-line` rule.
 */
type RuleOptions = [
  {
    /**
     * Set the maximum number of consecutive blank lines to allow.
     *
     * This value must be an integer greater than or equal to `1`.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-consecutive-blank-line#max
     * @default 1
     */
    max: number;
    /**
     * `false` allows consecutive blank lines in all blockquotes.
     * The `skipCode` and `skipMath` options also apply inside blockquotes.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-consecutive-blank-line#checkinblockquote
     * @default true
     */
    checkInBlockquote: boolean;
    /**
     * `true` allows consecutive blank lines in all code blocks, while `string[]` allows consecutive blank lines only in code blocks for the specified languages.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-consecutive-blank-line#skipcode
     * @default true
     */
    skipCode: boolean | string[];
    /**
     * `true` allows consecutive blank lines in all math blocks.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-consecutive-blank-line#skipmath
     * @default true
     */
    skipMath: boolean;
  },
];
type MessageIds = 'noConsecutiveBlankLine';

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow consecutive blank lines',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-consecutive-blank-line'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'whitespace',

    schema: [
      {
        type: 'object',
        properties: {
          max: {
            type: 'integer',
            minimum: 1,
          },
          checkInBlockquote: {
            type: 'boolean',
          },
          skipCode: {
            oneOf: [
              {
                type: 'boolean',
              },
              {
                type: 'array',
                items: {
                  type: 'string',
                },
                uniqueItems: true,
              },
            ],
          },
          skipMath: {
            type: 'boolean',
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        max: 1,
        checkInBlockquote: true,
        skipCode: true,
        skipMath: true,
      },
    ],

    messages: {
      noConsecutiveBlankLine:
        'More than {{ max }} consecutive blank line{{ s }} {{ verb }} not allowed.',
    },
  },

  create(context) {
    const { options, sourceCode } = context;
    const [{ max, checkInBlockquote, skipCode, skipMath }] = options;
    const { lines, text } = sourceCode;

    const blockquoteDepthChanges: number[] = []; // 0-based line indices, like `lines`.
    const skipRanges = new SkipRanges();

    return {
      blockquote(node) {
        if (!checkInBlockquote) return;

        const { start, end } = sourceCode.getLoc(node);

        blockquoteDepthChanges[start.line - 1] =
          (blockquoteDepthChanges[start.line - 1] ?? 0) + 1;
        blockquoteDepthChanges[end.line] = (blockquoteDepthChanges[end.line] ?? 0) - 1;
      },

      code(node) {
        if (
          Array.isArray(skipCode) ? node.lang && skipCode.includes(node.lang) : skipCode
        )
          skipRanges.push(sourceCode.getRange(node)); // Store range information of `Code`.
      },

      math(node) {
        if (skipMath) skipRanges.push(sourceCode.getRange(node)); // Store range information of `Math`.
      },

      'root:exit'() {
        let blockquoteDepth = -1; // NOTE: Depth `0` is the first blockquote level, which is the top level.
        let consecutiveBlankLineCount = 0;

        for (let currentLineIdx = 0; currentLineIdx < lines.length; currentLineIdx++) {
          const startLoc = {
            line: currentLineIdx + 1,
            column: 1,
          } as const;
          const endLoc = {
            line: currentLineIdx + 2,
            column: 1,
          } as const;

          // Get the change in blockquote depth for this line.
          const depthChange = blockquoteDepthChanges[currentLineIdx];
          // Add the change to the current depth.
          blockquoteDepth += depthChange ?? 0;
          // Reset the blank line count at blockquote boundaries, even if the depth stays the same.
          if (depthChange !== undefined) consecutiveBlankLineCount = 0;

          if (
            skipRanges.includes(sourceCode.getIndexFromLoc(startLoc)) ||
            !isBlankLine(lines[currentLineIdx], blockquoteDepth)
          ) {
            consecutiveBlankLineCount = 0;
          } else {
            consecutiveBlankLineCount++;
          }

          if (max < consecutiveBlankLineCount) {
            const lastAllowedBlankLineIdx =
              currentLineIdx - consecutiveBlankLineCount + max;

            context.report({
              loc: {
                start: startLoc,
                end: endLoc,
              },

              data: {
                max,
                s: max === 1 ? '' : 's',
                verb: max === 1 ? 'is' : 'are',
              },

              messageId: 'noConsecutiveBlankLine',

              fix(fixer) {
                /*
                 * When the consecutive blank-line run reaches EOF, the fixer must remove the
                 * whole excess tail at once instead of removing only the current line.
                 *
                 * `currentLineIdx + 1 === lines.length` means the current line is the final
                 * logical line in `sourceCode.lines`. In a case like `foo\n\n\n  ` with
                 * `max: 1`, the final line is still a blank line, but it may contain spaces.
                 * If we only remove from the current line start, those trailing spaces can
                 * survive and produce `foo\n  ` instead of the intended `foo\n`.
                 *
                 * The start of the removal range is calculated from the last blank line that
                 * is still allowed by `max`:
                 *
                 *   currentLineIdx - consecutiveBlankLineCount
                 *     -> zero-based index of the first line in the current blank-line run
                 *
                 *   + max
                 *     -> zero-based index of the last blank line we want to keep
                 *
                 *   + 1
                 *     -> convert the zero-based line index to ESLint's one-based loc line
                 *
                 * The column is `lines[lastAllowedBlankLineIdx].length + 1`, which points to the
                 * end of that allowed blank line. The range then ends at `text.length`, so
                 * everything after the allowed blank line is removed, including remaining blank
                 * lines, line endings, and any spaces on the final blank line.
                 *
                 * Example with `foo\n\n\n  ` and `max: 1`:
                 *
                 *   lines = ['foo', '', '', '  ']
                 *   currentLineIdx = 3
                 *   consecutiveBlankLineCount = 3
                 *   max = 1
                 *
                 *   lastAllowedBlankLineIdx = 3 - 3 + 1 = 1
                 *
                 * So the fixer removes from the end of line 2 to EOF, producing `foo\n`.
                 */
                if (currentLineIdx + 1 === lines.length) {
                  return fixer.removeRange([
                    sourceCode.getIndexFromLoc({
                      line: lastAllowedBlankLineIdx + 1,
                      column: lines[lastAllowedBlankLineIdx].length + 1,
                    }),
                    text.length,
                  ]);
                } else {
                  return fixer.removeRange([
                    sourceCode.getIndexFromLoc(startLoc),
                    sourceCode.getIndexFromLoc(endLoc),
                  ]);
                }
              },
            });
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
