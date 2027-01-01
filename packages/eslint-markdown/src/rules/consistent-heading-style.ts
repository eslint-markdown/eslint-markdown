/**
 * @fileoverview Rule to enforce consistent heading style.
 * @author Ga eun Lee(tooth-is-silver)
 * @author lumir(lumirlumir)
 * @see https://github.com/DavidAnson/markdownlint/blob/v0.41.1/lib/md003.mjs
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Heading } from 'mdast';
import { HEADING_STYLE, getHeadingStyle, getNewline } from '../core/utils/index.js';
import { URL_RULE_DOCS, trailingAtxHeadingHashRegex } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

type RuleOptions = [
  {
    /**
     * When `style` is set to `'consistent'`, the rule enforces that all headings in the document use the same style as the first one encountered.
     *
     * You can also specify a particular style by setting `style` to one of the following values:
     *
     * - `'atx'`: Require ATX headings at every level, such as `## Heading`.
     * - `'atx-closed'`: Require closed ATX headings at every level, such as `## Heading ##`.
     * - `'setext'`: Require Setext headings at levels 1 and 2. Headings at levels 3 through 6 are reported because Setext does not support those levels.
     * - `'setext-with-atx'`: Require Setext headings at levels 1 and 2, and ATX headings at levels 3 through 6.
     * - `'setext-with-atx-closed'`: Require Setext headings at levels 1 and 2, and closed ATX headings at levels 3 through 6.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-heading-style#style
     * @default 'consistent'
     */
    style: (typeof EXTENDED_HEADING_STYLE)[number];
  },
];
type MessageIds = 'style' | 'suggestAtxToSetext' | 'suggestAtxClosedToSetext';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const SETEXT_MAX_DEPTH = 2;

const EXTENDED_HEADING_STYLE = [
  'consistent',
  ...HEADING_STYLE,
  'setext-with-atx',
  'setext-with-atx-closed',
] as const;

/**
 * Returns the setext marker for the given heading depth.
 * @param depth The depth of the heading (`1` or `2`).
 * @returns The setext marker for the given heading depth.
 */
function getSetextMarker(depth: Heading['depth']): string {
  return depth === 1 ? '=' : '-';
}

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce consistent heading style',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('consistent-heading-style'),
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
            enum: EXTENDED_HEADING_STYLE,
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        style: 'consistent',
      },
    ],

    messages: {
      style: 'Heading style should be `{{ style }}`.',
      suggestAtxToSetext: 'Replace ATX heading with a Setext heading.',
      suggestAtxClosedToSetext: 'Replace ATX closed heading with a Setext heading.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ style }] = context.options;
    const newline = getNewline(context.settings);

    let headingStyle = style === 'consistent' ? null : style;
    let currentHeadingStyle: 'atx' | 'atx-closed' | 'setext' | null = null;
    let expectedHeadingStyle: 'atx' | 'atx-closed' | 'setext' | null = null;

    function reportStyle(
      node: Heading,
      fix: NonNullable<Parameters<typeof context.report>[0]['fix']> | null = null,
      ...suggest: NonNullable<Parameters<typeof context.report>[0]['suggest']>
    ) {
      context.report({
        node,

        messageId: 'style',

        data: {
          style: expectedHeadingStyle,
        },

        fix,

        suggest,
      });
    }

    return {
      // The `heading` selector is more general, so it is visited before the other `heading[xxx]` selectors.
      heading(node) {
        currentHeadingStyle = getHeadingStyle(node, sourceCode);

        if (headingStyle === null) {
          headingStyle = currentHeadingStyle;
        }
      },

      [`heading[depth<=${SETEXT_MAX_DEPTH}]`]() {
        if (
          headingStyle === 'setext-with-atx' ||
          headingStyle === 'setext-with-atx-closed'
        ) {
          expectedHeadingStyle = 'setext';
        } else {
          expectedHeadingStyle = headingStyle;
        }
      },

      [`heading[depth>${SETEXT_MAX_DEPTH}]`]() {
        if (headingStyle === 'setext-with-atx') {
          expectedHeadingStyle = 'atx';
        } else if (headingStyle === 'setext-with-atx-closed') {
          expectedHeadingStyle = 'atx-closed';
        } else {
          expectedHeadingStyle = headingStyle;
        }
      },

      'heading:exit'(node) {
        if (currentHeadingStyle === expectedHeadingStyle) {
          // Early return if the current heading style matches the expected heading style.
          return;
        }

        /*
         * Possible fix combinations include:
         *
         * - autofix: 🔧
         * - suggestion: 💡
         * - no fix: ❌
         *
         * 1. Converting `atx` to `atx-closed`.
         *   1-1. If `atx` is empty, it can be converted to `atx-closed`. (🔧)
         *   1-2. If `atx` is not empty, it can be converted to `atx-closed`. (🔧)
         * 2. Converting `atx` to `setext`.
         *   2-1. If `atx` is empty, it cannot be converted to `setext`. (❌)
         *   2-2. If `atx` is not empty:
         *     2-2-1. If its depth is 1 or 2, conversion can be offered as a suggestion. (💡)
         *            Some edge cases are unsafe: `# > Heading`, `# - Heading`, and `# 1. Heading`.
         *     2-2-2. If its depth is greater than 2, it cannot be converted to `setext`. (❌)
         * 3. Converting `atx-closed` to `atx`.
         *   3-1. If `atx-closed` is empty, it can be converted to `atx`. (🔧)
         *   3-2. If `atx-closed` is not empty, it can be converted to `atx`. (🔧)
         * 4. Converting `atx-closed` to `setext`.
         *   4-1. If `atx-closed` is empty, it cannot be converted to `setext`. (❌)
         *   4-2. If `atx-closed` is not empty:
         *     4-2-1. If its depth is 1 or 2, conversion can be offered as a suggestion. (💡)
         *            Some edge cases are unsafe: `# > Heading #`, `# - Heading #`, and `# 1. Heading #`.
         *     4-2-2. If its depth is greater than 2, it cannot be converted to `setext`. (❌)
         * 5. Converting `setext` to `atx`.
         *   5-1. Setext headings cannot be empty (https://spec.commonmark.org/0.31.2/#example-97)
         *   5-2. If `setext` is not empty:
         *     5-2-1. If it is single-line, it can be converted to `atx`. (🔧)
         *     5-2-2. If it is multiline, it cannot be converted to `atx`. (❌)
         * 6. Converting `setext` to `atx-closed`.
         *   6-1. Setext headings cannot be empty (https://spec.commonmark.org/0.31.2/#example-97)
         *   6-2. If `setext` is not empty:
         *     6-2-1. If it is single-line, it can be converted to `atx-closed`. (🔧)
         *     6-2-2. If it is multiline, it cannot be converted to `atx-closed`. (❌)
         */

        const [nodeStartOffset, nodeEndOffset] = sourceCode.getRange(node);

        // The final style checks are exhaustive after matching styles return early.
        if (currentHeadingStyle === 'atx') {
          if (expectedHeadingStyle === 'atx-closed') {
            if (node.children.length === 0) {
              reportStyle(node, function* fix(fixer) {
                if (nodeStartOffset + node.depth === nodeEndOffset) {
                  yield fixer.insertTextAfter(node, ' ');
                }

                yield fixer.insertTextAfter(node, '#'.repeat(node.depth));
              });
            } else {
              reportStyle(node, function* fix(fixer) {
                const [, lastChildNodeEndOffset] = sourceCode.getRange(
                  node.children[node.children.length - 1],
                );

                if (lastChildNodeEndOffset === nodeEndOffset) {
                  yield fixer.insertTextAfter(node, ' ');
                }

                yield fixer.insertTextAfter(node, '#'.repeat(node.depth));
              });
            }
            /* v8 ignore start */
          } else if (expectedHeadingStyle === 'setext') {
            /* v8 ignore stop */
            if (node.children.length === 0) {
              // Empty ATX headings cannot be converted to Setext headings,
              // so report the mismatch without a fix.
              reportStyle(node);
            } else if (node.depth <= SETEXT_MAX_DEPTH) {
              reportStyle(node, null, {
                messageId: 'suggestAtxToSetext',

                *fix(fixer) {
                  const [firstChildNodeStartOffset] = sourceCode.getRange(
                    node.children[0],
                  );
                  const [, lastChildNodeEndOffset] = sourceCode.getRange(
                    node.children[node.children.length - 1],
                  );

                  yield fixer.removeRange([nodeStartOffset, firstChildNodeStartOffset]);

                  yield fixer.replaceTextRange(
                    [lastChildNodeEndOffset, nodeEndOffset],
                    `${newline}${getSetextMarker(node.depth).repeat(lastChildNodeEndOffset - firstChildNodeStartOffset)}`,
                  );
                },
              });
            } else {
              reportStyle(node);
            }
          }
        } else if (currentHeadingStyle === 'atx-closed') {
          if (expectedHeadingStyle === 'atx') {
            if (node.children.length === 0) {
              reportStyle(node, fixer =>
                fixer.removeRange([nodeStartOffset + node.depth, nodeEndOffset]),
              );
            } else {
              reportStyle(node, fixer => {
                const [, lastChildNodeEndOffset] = sourceCode.getRange(
                  node.children[node.children.length - 1],
                );

                return fixer.removeRange([lastChildNodeEndOffset, nodeEndOffset]);
              });
            }
            /* v8 ignore start */
          } else if (expectedHeadingStyle === 'setext') {
            /* v8 ignore stop */
            if (node.children.length === 0) {
              // Empty ATX Closed headings cannot be converted to Setext headings,
              // so report the mismatch without a fix.
              reportStyle(node);
            } else if (node.depth <= SETEXT_MAX_DEPTH) {
              reportStyle(node, null, {
                messageId: 'suggestAtxClosedToSetext',

                *fix(fixer) {
                  const [firstChildNodeStartOffset] = sourceCode.getRange(
                    node.children[0],
                  );
                  const [, lastChildNodeEndOffset] = sourceCode.getRange(
                    node.children[node.children.length - 1],
                  );

                  yield fixer.removeRange([nodeStartOffset, firstChildNodeStartOffset]);

                  yield fixer.replaceTextRange(
                    [lastChildNodeEndOffset, nodeEndOffset],
                    `${newline}${getSetextMarker(node.depth).repeat(lastChildNodeEndOffset - firstChildNodeStartOffset)}`,
                  );
                },
              });
            } else {
              reportStyle(node);
            }
          }
          /* v8 ignore start */
        } else if (currentHeadingStyle === 'setext') {
          /* v8 ignore stop */
          const firstChildNode = node.children[0];
          const lastChildNode = node.children[node.children.length - 1];

          const { start } = sourceCode.getLoc(firstChildNode);
          const { end } = sourceCode.getLoc(lastChildNode);

          if (expectedHeadingStyle === 'atx') {
            if (start.line === end.line /* Singleline Heading */) {
              reportStyle(node, function* fix(fixer) {
                const [lastChildNodeStartOffset, lastChildNodeEndOffset] =
                  sourceCode.getRange(lastChildNode);

                // Prevent trailing hashes from becoming an ATX closing sequence.
                const match = trailingAtxHeadingHashRegex.exec(
                  sourceCode.getText(lastChildNode),
                );

                if (match) {
                  yield fixer.insertTextBeforeRange(
                    [lastChildNodeStartOffset + match.index + 1, lastChildNodeEndOffset],
                    '\\',
                  );
                }

                yield fixer.insertTextBefore(
                  firstChildNode,
                  `${'#'.repeat(node.depth)} `,
                );

                yield fixer.removeRange([lastChildNodeEndOffset, nodeEndOffset]);
              });
            } else /* Multiline Heading */ {
              reportStyle(node);
            }
            /* v8 ignore start */
          } else if (expectedHeadingStyle === 'atx-closed') {
            /* v8 ignore stop */
            if (start.line === end.line /* Singleline Heading */) {
              reportStyle(node, function* fix(fixer) {
                const [, lastChildNodeEndOffset] = sourceCode.getRange(lastChildNode);

                yield fixer.insertTextBefore(
                  firstChildNode,
                  `${'#'.repeat(node.depth)} `,
                );

                yield fixer.replaceTextRange(
                  [lastChildNodeEndOffset, nodeEndOffset],
                  ` ${'#'.repeat(node.depth)}`,
                );
              });
            } else /* Multiline Heading */ {
              reportStyle(node);
            }
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
