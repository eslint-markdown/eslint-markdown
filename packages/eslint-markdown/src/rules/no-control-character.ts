/**
 * @fileoverview Rule to disallow control character.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { SkipRanges } from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-control-character` rule.
 */
type RuleOptions = [
  {
    /**
     * When specified, specific control characters are allowed if they match one of the characters in this array.
     *
     * This is useful for ignoring certain control characters that are intentionally used in the document.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-control-character#allow
     * @default []
     */
    allow: string[];
    /**
     * `true` allows control characters in all code blocks, while `string[]` allows control characters only in code blocks for the specified languages.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-control-character#skipcode
     * @default true
     */
    skipCode: boolean | string[];
    /**
     * `true` allows control characters in all inline code.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-control-character#skipinlinecode
     * @default true
     */
    skipInlineCode: boolean;
    /**
     * `true` allows control characters in all math blocks.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-control-character#skipmath
     * @default false
     */
    skipMath: boolean;
    /**
     * `true` allows control characters in all inline math.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-control-character#skipinlinemath
     * @default false
     */
    skipInlineMath: boolean;
  },
];
type MessageIds = 'noControlCharacter' | 'suggestRemove';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const controlCharacterRegex = // eslint-disable-next-line no-control-regex -- Needed for rule definition.
  /[\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\u0008\u000b\u000c\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f\u007f\u0080\u0081\u0082\u0083\u0084\u0085\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090\u0091\u0092\u0093\u0094\u0095\u0096\u0097\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u202c\u202d\u202e]/gu;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow control character',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-control-character'),
      recommended: true,
      stylistic: false,
    },

    hasSuggestions: true,

    schema: [
      {
        type: 'object',
        properties: {
          allow: {
            type: 'array',
            items: {
              type: 'string',
            },
            uniqueItems: true,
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
          skipInlineCode: {
            type: 'boolean',
          },
          skipMath: {
            type: 'boolean',
          },
          skipInlineMath: {
            type: 'boolean',
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        allow: [],
        skipCode: true,
        skipInlineCode: true,
        skipMath: false,
        skipInlineMath: false,
      },
    ],

    messages: {
      noControlCharacter: 'Control character `{{ controlCharacter }}` is not allowed.',
      suggestRemove: 'Remove control character `{{ controlCharacter }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ allow, skipCode, skipInlineCode, skipMath, skipInlineMath }] =
      context.options;

    const skipRanges = new SkipRanges();

    return {
      code(node) {
        if (
          Array.isArray(skipCode) ? node.lang && skipCode.includes(node.lang) : skipCode
        )
          skipRanges.push(sourceCode.getRange(node)); // Store range information of `Code`.
      },

      inlineCode(node) {
        if (skipInlineCode) skipRanges.push(sourceCode.getRange(node)); // Store range information of `InlineCode`.
      },

      math(node) {
        if (skipMath) skipRanges.push(sourceCode.getRange(node)); // Store range information of `Math`.
      },

      inlineMath(node) {
        if (skipInlineMath) skipRanges.push(sourceCode.getRange(node)); // Store range information of `InlineMath`.
      },

      'root:exit'() {
        const matches = sourceCode.text.matchAll(controlCharacterRegex);

        for (const match of matches) {
          const controlCharacter = match[0];

          if (allow.includes(controlCharacter)) continue;

          const startOffset = match.index;
          const endOffset = startOffset + controlCharacter.length;

          if (skipRanges.includes(startOffset)) continue;

          const controlCharacterCode = `U+${controlCharacter.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`;

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(startOffset),
              end: sourceCode.getLocFromIndex(endOffset),
            },

            data: {
              controlCharacter: controlCharacterCode,
            },

            messageId: 'noControlCharacter',

            suggest: [
              {
                messageId: 'suggestRemove',

                data: {
                  controlCharacter: controlCharacterCode,
                },

                fix(fixer) {
                  return fixer.removeRange([startOffset, endOffset]);
                },
              },
            ],
          });
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
