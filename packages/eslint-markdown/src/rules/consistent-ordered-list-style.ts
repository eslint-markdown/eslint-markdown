/**
 * @fileoverview Rule to enforce consistent ordered list style.
 * @author Ga eun Lee(tooth-is-silver)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { ListItem } from 'mdast';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

type OrderedListStyle = (typeof ORDERED_LIST_STYLE)[number];
/**
 * Options for the `consistent-ordered-list-style` rule.
 */
type RuleOptions = [
  {
    /**
     * When `style` is set to `'one-or-ordered'`, the rule allows either the `'one'` or `'ordered'` style based on the first two list item prefixes.
     *
     * When `style` is set to `'one'`, the rule requires every prefix to be `1`.
     *
     * When `style` is set to `'ordered'`, the rule requires prefixes to increase sequentially, starting from `1` or from `0` when the list has two or more items.
     *
     * When `style` is set to `'zero'`, the rule requires every prefix to be `0`.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-ordered-list-style#style
     * @default 'one-or-ordered'
     */
    style: 'one-or-ordered' | OrderedListStyle;
  },
];
type MessageIds = 'style';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const ORDERED_LIST_STYLE = ['one', 'ordered', 'zero'] as const;

/**
 * Ordered list start numbers must be nine digits or less.
 * @see https://spec.commonmark.org/0.31.2/#example-265
 */
const orderedListPrefixRegex = /^(?:(?<padding>0)\d{1,8}|\d{1,9})/u;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce consistent ordered list style',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('consistent-ordered-list-style'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'code',

    schema: [
      {
        type: 'object',
        properties: {
          style: {
            enum: ['one-or-ordered', ...ORDERED_LIST_STYLE],
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        style: 'one-or-ordered',
      },
    ],

    messages: {
      style: 'Ordered list style should be `{{ style }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ style }] = context.options;

    const orderedListPrefixesStack: {
      startOffset: number;
      endOffset: number;
      endColumn: number;
      number: number;
      zeroPaddingWidth: number;
    }[][] = [];

    return {
      'list[ordered=true]'() {
        orderedListPrefixesStack.push([]);
      },

      'list[ordered=true] > listItem'(node: ListItem) {
        const [nodeStartOffset] = sourceCode.getRange(node);
        const { start } = sourceCode.getLoc(node);

        // `match` is never `null` because this visitor only runs for
        // ordered list items, whose source text starts with a numeric marker.
        const match = orderedListPrefixRegex.exec(sourceCode.getText(node))!;
        const orderedListPrefix = match[0];

        orderedListPrefixesStack[orderedListPrefixesStack.length - 1].push({
          startOffset: nodeStartOffset,
          endOffset: nodeStartOffset + orderedListPrefix.length,
          endColumn: start.column + orderedListPrefix.length,
          number: Number(orderedListPrefix),
          zeroPaddingWidth: match.groups?.padding ? orderedListPrefix.length : 0,
        });
      },

      'list[ordered=true]:exit'() {
        // Can never be `undefined` because `list[ordered=true]` always pushes to the stack before exiting.
        const orderedListPrefixes = orderedListPrefixesStack.pop()!;
        const [firstOrderedListPrefix, secondOrderedListPrefix] = orderedListPrefixes;
        const hasMultipleItems = orderedListPrefixes.length > 1;
        const isRightAligned =
          hasMultipleItems &&
          orderedListPrefixes.every(
            ({ endColumn }) => endColumn === firstOrderedListPrefix.endColumn,
          );

        let orderedListStyle = style;

        if (orderedListStyle === 'one-or-ordered') {
          orderedListStyle =
            hasMultipleItems &&
            (firstOrderedListPrefix.number === 0 || secondOrderedListPrefix.number !== 1)
              ? 'ordered'
              : 'one';
        }

        let expectedOrderedListPrefixNumber =
          orderedListStyle === 'zero' ||
          (orderedListStyle === 'ordered' &&
            hasMultipleItems &&
            firstOrderedListPrefix.number === 0)
            ? 0
            : 1;

        for (const { startOffset, endOffset, number } of orderedListPrefixes) {
          if (number !== expectedOrderedListPrefixNumber) {
            const expectedOrderedListPrefix = String(expectedOrderedListPrefixNumber)
              .padStart(firstOrderedListPrefix.zeroPaddingWidth, '0')
              .padStart(isRightAligned ? endOffset - startOffset : 0, ' ');

            context.report({
              loc: {
                start: sourceCode.getLocFromIndex(startOffset),
                end: sourceCode.getLocFromIndex(endOffset),
              },

              messageId: 'style',

              data: {
                style: orderedListStyle,
              },

              fix(fixer) {
                return fixer.replaceTextRange(
                  [startOffset, endOffset],
                  expectedOrderedListPrefix,
                );
              },
            });
          }

          if (orderedListStyle === 'ordered') {
            expectedOrderedListPrefixNumber++;
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
