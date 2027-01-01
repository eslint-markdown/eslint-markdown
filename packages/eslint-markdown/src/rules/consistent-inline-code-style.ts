/**
 * @fileoverview Rule to enforce consistent inline code style.
 * @author lumir(lumirlumir)
 * @see https://github.com/DavidAnson/markdownlint/blob/v0.40.0/lib/md038.mjs
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { URL_RULE_DOCS } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `consistent-inline-code-style` rule.
 */
type RuleOptions = [];
type MessageIds = 'style';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

// `\s` in regular expressions matches whitespace characters beyond `\r`, `\n`, ` `, and `\t`,
// so we explicitly use `[\r\n \t]` to match those characters to avoid unexpected matches.
const leadingInlineCodeRegex =
  /^(?<leadingBackticks>`*)(?<leadingSpaces>[\r\n \t]+)(?<firstChar>[^\r\n \t])/;
const trailingInlineCodeRegex =
  /(?<lastChar>[^\r\n \t])(?<trailingSpaces>[\r\n \t]+)(?<trailingBackticks>`*)$/;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = RuleOptions;

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce consistent inline code style',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('consistent-inline-code-style'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'whitespace',

    messages: {
      style: 'Inline code should not have extra spaces or tabs next to backticks.',
    },
  },

  create(context) {
    const { sourceCode } = context;

    /**
     * @param startOffset Start offset of the extra whitespace.
     * @param endOffset End offset of the extra whitespace.
     */
    function reportStyle(startOffset: number, endOffset: number) {
      context.report({
        loc: {
          start: sourceCode.getLocFromIndex(startOffset),
          end: sourceCode.getLocFromIndex(endOffset),
        },

        messageId: 'style',

        fix(fixer) {
          return fixer.removeRange([startOffset, endOffset]);
        },
      });
    }

    return {
      inlineCode(node) {
        // ------------------------------------------------------------------------
        // 1. Extract the text and offsets of the inline code node.
        // ------------------------------------------------------------------------

        const text = sourceCode.getText(node);
        const [nodeStartOffset, nodeEndOffset] = sourceCode.getRange(node);

        // ------------------------------------------------------------------------
        // 2. Extract the leading spaces and backticks of the inline code node.
        // ------------------------------------------------------------------------

        const { leadingBackticks = '', leadingSpaces: leadingSpacesText = '' } =
          text.match(leadingInlineCodeRegex)?.groups ?? {};
        const { leadingSpaces: leadingSpacesValue = '', firstChar = '' } =
          node.value.match(leadingInlineCodeRegex)?.groups ?? {};

        const startBacktick = firstChar === '`';
        const startPaddingLength =
          // `startPaddingLength` is always `0` or `1` because the parser consumes at most one padding space on each side.
          (leadingSpacesText.length - leadingSpacesValue.length) as 0 | 1;
        const startBacktickSpaceAdjustment = startBacktick && !startPaddingLength ? 1 : 0;
        const startSpaces = leadingSpacesValue.length > startBacktickSpaceAdjustment;

        // ------------------------------------------------------------------------
        // 3. Extract the trailing spaces and backticks of the inline code node.
        // ------------------------------------------------------------------------

        const { trailingSpaces: trailingSpacesText = '', trailingBackticks = '' } =
          text.match(trailingInlineCodeRegex)?.groups ?? {};
        const { lastChar = '', trailingSpaces: trailingSpacesValue = '' } =
          node.value.match(trailingInlineCodeRegex)?.groups ?? {};

        const endBacktick = lastChar === '`';
        const endPaddingLength =
          // `endPaddingLength` is always `0` or `1` because the parser consumes at most one padding space on each side.
          (trailingSpacesText.length - trailingSpacesValue.length) as 0 | 1;
        const endBacktickSpaceAdjustment = endBacktick && !endPaddingLength ? 1 : 0;
        const endSpaces = trailingSpacesValue.length > endBacktickSpaceAdjustment;

        // ------------------------------------------------------------------------
        // 4. Report if there are extra spaces or tabs next to backticks.
        // ------------------------------------------------------------------------

        const removePadding = startSpaces && endSpaces && !startBacktick && !endBacktick;

        if (startSpaces) {
          const baseOffset = nodeStartOffset + leadingBackticks.length;

          reportStyle(
            baseOffset + (removePadding ? 0 : startPaddingLength),
            baseOffset + leadingSpacesText.length - startBacktickSpaceAdjustment,
          );
        }

        if (endSpaces) {
          const baseOffset = nodeEndOffset - trailingBackticks.length;

          reportStyle(
            baseOffset - trailingSpacesText.length + endBacktickSpaceAdjustment,
            baseOffset - (removePadding ? 0 : endPaddingLength),
          );
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
