/**
 * @fileoverview Rule to enforce consistent strong style.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

type StrongStyle = (typeof STRONG_STYLE)[number];
/**
 * Options for the `consistent-strong-style` rule.
 */
type RuleOptions = [
  {
    /**
     * When `style` is set to `'consistent'`, the rule enforces that all strong in the document use the same style as the first one encountered.
     * @see https://eslint-markdown.lumir.page/docs/rules/consistent-strong-style#style
     * @default 'consistent'
     */
    style: 'consistent' | StrongStyle;
  },
];
type MessageIds = 'style';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const STRONG_STYLE = ['*', '_'] as const;

/**
 * Matches a Unicode whitespace or punctuation character as defined by CommonMark.
 * @see https://spec.commonmark.org/0.31.2/#unicode-punctuation-character
 */
const whitespaceOrPunctuationRegex = /[\s\p{P}\p{S}]/u;

/**
 * Checks whether a `_` delimiter can be placed next to the character at the offset.
 * @param text The Markdown source text.
 * @param offset Offset of the character next to the delimiter.
 * @param isWrappingDelimiter Whether the character is a delimiter of the emphasis or strong wrapping this node.
 */
function isUnderscoreBoundary(
  text: string,
  offset: number,
  isWrappingDelimiter: boolean,
) {
  const character = text[offset];

  // Any other `_` merges into the new delimiter.
  if (character === '_' && !isWrappingDelimiter) {
    return false;
  }

  // Intraword `_` cannot open or close emphasis.
  if (character !== undefined && !whitespaceOrPunctuationRegex.test(character)) {
    return false;
  }

  return true;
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
      description: 'Enforce consistent strong style',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('consistent-strong-style'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'code',

    schema: [
      {
        type: 'object',
        properties: {
          style: {
            enum: ['consistent', ...STRONG_STYLE],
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
      style: 'Strong style should be `{{ style }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ style }] = context.options;

    let strongStyle: StrongStyle | null = style === 'consistent' ? null : style;

    /**
     * @param startOffset Start offset of the style marker.
     * @param endOffset End offset of the style marker.
     * @param isFixable Whether the style marker can be changed without losing the strong style.
     */
    function reportStyle(startOffset: number, endOffset: number, isFixable: boolean) {
      const stringifiedStrongStyle = String(strongStyle).repeat(2);

      context.report({
        loc: {
          start: sourceCode.getLocFromIndex(startOffset),
          end: sourceCode.getLocFromIndex(endOffset),
        },

        messageId: 'style',

        data: {
          style: stringifiedStrongStyle,
        },

        fix(fixer) {
          if (!isFixable) {
            return null;
          }

          return fixer.replaceTextRange([startOffset, endOffset], stringifiedStrongStyle);
        },
      });
    }

    return {
      strong(node) {
        const [nodeStartOffset, nodeEndOffset] = sourceCode.getRange(node);
        const currentStrongStyle = sourceCode.text[nodeStartOffset] as StrongStyle;

        if (strongStyle === null) {
          strongStyle = currentStrongStyle;
        }

        if (strongStyle !== currentStrongStyle) {
          let isFixable = true;

          if (strongStyle === '_') {
            const parent = sourceCode.getParent(node);
            const isInsideEmphasis =
              parent?.type === 'emphasis' || parent?.type === 'strong';
            const isFirstChild = isInsideEmphasis && parent.children[0] === node;
            const isLastChild = isInsideEmphasis && parent.children.at(-1) === node;

            const canChangeBefore = isUnderscoreBoundary(
              sourceCode.text,
              nodeStartOffset - 1,
              isFirstChild,
            );
            const canChangeAfter = isUnderscoreBoundary(
              sourceCode.text,
              nodeEndOffset,
              isLastChild,
            );

            // `_` in the text can pair with the new delimiter.
            const canChangeInside = node.children.every(
              child => child.type !== 'text' || !child.value.includes('_'),
            );

            isFixable = canChangeBefore && canChangeAfter && canChangeInside;
          }

          reportStyle(nodeStartOffset, nodeStartOffset + 2, isFixable);
          reportStyle(nodeEndOffset - 2, nodeEndOffset, isFixable);
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
