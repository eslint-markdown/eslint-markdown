/**
 * @fileoverview Rule to enforce consistent strong style.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { URL_RULE_DOCS } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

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
 * Checks whether a `_` delimiter can be placed next to the character at the offset.
 * @param text The Markdown source text.
 * @param offset Offset of the character next to the delimiter.
 * @param isParentDelimiter Whether the character belongs to the parent node's delimiter.
 */
function isUnderscoreBoundary(text: string, offset: number, isParentDelimiter: boolean) {
  const character = text[offset];

  // `_` that is not the parent delimiter merges into the new delimiter and changes how it pairs.
  if (character === '_' && !isParentDelimiter) {
    return false;
  }

  // Intraword `_` cannot open or close emphasis.
  if (character !== undefined && !/[\s\p{P}\p{S}]/u.test(character)) {
    return false;
  }

  return true;
}

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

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

            isFixable = canChangeBefore && canChangeAfter;
          }

          reportStyle(nodeStartOffset, nodeStartOffset + 2, isFixable);
          reportStyle(nodeEndOffset - 2, nodeEndOffset, isFixable);
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
