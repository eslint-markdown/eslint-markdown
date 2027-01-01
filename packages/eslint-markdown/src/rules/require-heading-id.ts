/**
 * @fileoverview Rule to enforce the use of heading IDs.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Heading } from 'mdast';
import { escapeStringRegexp, getElementsByTagName } from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `require-heading-id` rule.
 */
type RuleOptions = [
  /**
   * `'always'` enforces the presence of heading IDs. `'never'` disallows heading IDs.
   * @default 'always'
   */
  'always' | 'never',
  {
    /**
     * The left delimiter to use for heading IDs.
     * @see https://eslint-markdown.lumir.page/docs/rules/require-heading-id#leftdelimiter
     * @default '{'
     */
    leftDelimiter: string;
    /**
     * The right delimiter to use for heading IDs.
     * @see https://eslint-markdown.lumir.page/docs/rules/require-heading-id#rightdelimiter
     * @default '}'
     */
    rightDelimiter: string;
    /**
     * An array of heading depths to ignore.
     *
     * For example, `[1, 2]` would ignore level 1 and level 2 headings.
     * @see https://eslint-markdown.lumir.page/docs/rules/require-heading-id#allowdepths
     * @default []
     */
    allowDepths: Heading['depth'][];
    /**
     * Set to `false` to skip HTML headings (`<h1>` through `<h6>`) in both modes.
     * Markdown headings are still checked.
     * @see https://eslint-markdown.lumir.page/docs/rules/require-heading-id#checkhtml
     * @default true
     */
    checkHtml: boolean;
  },
];
type MessageIds = 'headingIdAlways' | 'headingIdNever';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const headingTagNameRegex = /^h[1-6]$/i;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce the use of heading IDs',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('require-heading-id'),
      recommended: false,
      stylistic: false,
    },

    fixable: 'code',

    schema: [
      {
        enum: ['always', 'never'],
      },
      {
        type: 'object',
        properties: {
          leftDelimiter: {
            type: 'string',
          },
          rightDelimiter: {
            type: 'string',
          },
          allowDepths: {
            type: 'array',
            items: {
              enum: [1, 2, 3, 4, 5, 6],
            },
            uniqueItems: true,
          },
          checkHtml: {
            type: 'boolean',
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      'always',
      {
        leftDelimiter: '{',
        rightDelimiter: '}',
        allowDepths: [],
        checkHtml: true,
      },
    ],

    messages: {
      headingIdAlways: 'Headings should have an ID attribute.',
      headingIdNever:
        'Headings should not have an ID attribute. Remove the `{{ headingId }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [mode, { leftDelimiter, rightDelimiter, allowDepths, checkHtml }] =
      context.options;

    const escapedLeftDelimiter = escapeStringRegexp(leftDelimiter);
    const escapedRightDelimiter = escapeStringRegexp(rightDelimiter);

    /**
     * We don't use the `[ \t]*$` pattern at the end of the regex because trailing
     * whitespace is already removed from a `heading` node's child `text` node.
     */
    const headingIdRegex = new RegExp(
      `(?<leadingSpaces>[ \t]+)(?<headingId>${escapedLeftDelimiter}#[^${escapedRightDelimiter}]+${escapedRightDelimiter})$`,
    );

    return {
      heading(node) {
        // If the heading's depth is included in `allowDepths`, skip it.
        if (allowDepths.includes(node.depth)) {
          return;
        }

        /*
         * Instead of using deep recursive traversal to find the final `text` node,
         * we simply access the node's last child directly with shallow traversal.
         *
         * This is because in the "Not OK" case, the `text` node is located
         * in the last position while DFS(Depth First Search) traversal,
         * but is located under `emphasis` or `strong` nodes.
         *
         * This is the situation we don't want to support.
         * There must be pure ` #{custom-id}` text at the end of the heading
         * without being wrapped by other nodes.
         *
         * OK:
         *
         * ```md
         * # heading {#custom-id}
         * ```
         *
         * Not OK:
         *
         * ```md
         * # heading *{#custom-id}*
         *           ^            ^
         *
         * # heading **{#custom-id}**
         *           ^^            ^^
         * ```
         */
        const lastChildNode = node.children.at(-1);

        /*
         * ATX headings and closed ATX headings that contain no content have no child nodes.
         *
         * ATX Headings:
         *
         * ```md
         * #
         *
         * ##
         *
         * ###
         * ```
         *
         * ATX Closed Headings:
         *
         * ```md
         * # #
         *
         * ## ##
         *
         * ### ###
         * ```
         */
        if (!lastChildNode) {
          // If there are no child nodes, intentionally skip it.
          // This is not the part we want to report.
          return;
        }

        /*
         * Missing heading IDs are reported on the last character of the last child
         * node rather than as a zero-width location (i.e. `column === endColumn`)
         * at the end of that node, because some editors such as VSCode render
         * zero-width diagnostics incorrectly.
         */
        const [lastChildNodeStartOffset, lastChildNodeEndOffset] =
          sourceCode.getRange(lastChildNode);

        // If the last child node is not a `text` node, report an error.
        if (lastChildNode.type !== 'text') {
          if (mode === 'always') {
            context.report({
              loc: {
                start: sourceCode.getLocFromIndex(lastChildNodeEndOffset - 1),
                end: sourceCode.getLocFromIndex(lastChildNodeEndOffset),
              },

              messageId: 'headingIdAlways',
            });
          }

          return;
        }

        const match = headingIdRegex.exec(sourceCode.getText(lastChildNode));

        if (!match || !match.groups) {
          if (mode === 'always') {
            context.report({
              loc: {
                start: sourceCode.getLocFromIndex(lastChildNodeEndOffset - 1),
                end: sourceCode.getLocFromIndex(lastChildNodeEndOffset),
              },

              messageId: 'headingIdAlways',
            });
          }

          return;
        }

        if (mode === 'never') {
          const { leadingSpaces, headingId } = match.groups;
          const leadingSpacesStartOffset = lastChildNodeStartOffset + match.index;
          const headingIdStartOffset = leadingSpacesStartOffset + leadingSpaces.length;
          const headingIdEndOffset = headingIdStartOffset + headingId.length;

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(headingIdStartOffset),
              end: sourceCode.getLocFromIndex(headingIdEndOffset),
            },

            data: {
              headingId,
            },

            messageId: 'headingIdNever',

            fix(fixer) {
              return fixer.replaceTextRange(
                [leadingSpacesStartOffset, headingIdEndOffset],
                '',
              );
            },
          });
        }
      },

      html(node) {
        if (!checkHtml) {
          return;
        }

        const [nodeStartOffset] = sourceCode.getRange(node);
        const html = sourceCode.getText(node);

        for (const { tagName, attrs, sourceCodeLocation } of getElementsByTagName(
          html,
          headingTagNameRegex,
        )) {
          const depth = Number(tagName[1]) as Heading['depth'];

          if (
            allowDepths.includes(depth) ||
            !sourceCodeLocation ||
            !sourceCodeLocation.startTag
          ) {
            continue;
          }

          const id = attrs.find(attribute => attribute.name === 'id');
          const startTagStartOffset =
            nodeStartOffset + sourceCodeLocation.startTag.startOffset;
          const startTagEndOffset =
            nodeStartOffset + sourceCodeLocation.startTag.endOffset;

          if (mode === 'always' && !id?.value) {
            context.report({
              loc: {
                start: sourceCode.getLocFromIndex(startTagStartOffset),
                end: sourceCode.getLocFromIndex(startTagEndOffset),
              },

              messageId: 'headingIdAlways',
            });
          } else if (mode === 'never' && id && sourceCodeLocation.attrs?.id) {
            const idStartOffset =
              nodeStartOffset + sourceCodeLocation.attrs.id.startOffset;
            const idEndOffset = nodeStartOffset + sourceCodeLocation.attrs.id.endOffset;

            context.report({
              loc: {
                start: sourceCode.getLocFromIndex(idStartOffset),
                end: sourceCode.getLocFromIndex(idEndOffset),
              },

              data: {
                headingId: sourceCode.text.slice(idStartOffset, idEndOffset),
              },

              messageId: 'headingIdNever',

              fix(fixer) {
                let leadingSpaces = 0;

                for (
                  let index = idStartOffset - 1;
                  startTagStartOffset <= index;
                  index--
                ) {
                  if (sourceCode.text[index] !== ' ' && sourceCode.text[index] !== '\t') {
                    break;
                  } else {
                    leadingSpaces++;
                  }
                }

                return fixer.removeRange([idStartOffset - leadingSpaces, idEndOffset]);
              },
            });
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
