/**
 * @fileoverview Rule to disallow emojis in text.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { URL_RULE_DOCS, gemojiRegex as originalGemojiRegex } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-emoji` rule.
 */
type RuleOptions = [
  {
    /**
     * When specified, specific emoji sequences are allowed if they match one of the strings in this array.
     *
     * This is useful when a document intentionally uses a small set of raw Unicode emojis or shortcode style emojis
     * while still disallowing all others. When `style` is `'gemoji'`, list shortcodes instead (e.g. `':smiley:'`).
     * @see https://eslint-markdown.lumir.page/docs/rules/no-emoji#allow
     * @default []
     */
    allow: string[];
    /**
     * Specifies the style of emojis to disallow.
     *
     * - `'emoji'`: Raw Unicode emojis (`😃`).
     * - `'gemoji'`: Shortcode style emojis (`:smiley:`).
     * @see https://eslint-markdown.lumir.page/docs/rules/no-emoji#style
     * @default 'emoji'
     */
    style: 'emoji' | 'gemoji';
  },
];
type MessageIds = 'noEmoji' | 'suggestRemove';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const emojiRegex = /\p{RGI_Emoji}/gv;
const gemojiRegex = new RegExp(originalGemojiRegex.source, 'g');

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow emojis in text',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-emoji'),
      recommended: false,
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
          style: {
            enum: ['emoji', 'gemoji'],
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        allow: [],
        style: 'emoji',
      },
    ],

    messages: {
      noEmoji: 'Emojis are not allowed.',
      suggestRemove: 'Remove emoji `{{ emoji }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ allow, style }] = context.options;

    return {
      text(node) {
        const [nodeStartOffset] = sourceCode.getRange(node);
        const matches = sourceCode
          .getText(node)
          .matchAll(style === 'emoji' ? emojiRegex : gemojiRegex);

        for (const match of matches) {
          const emoji = match[0];

          if (allow.includes(emoji)) continue;

          const startOffset = nodeStartOffset + match.index;
          const endOffset = startOffset + emoji.length;

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(startOffset),
              end: sourceCode.getLocFromIndex(endOffset),
            },

            messageId: 'noEmoji',

            suggest: [
              {
                messageId: 'suggestRemove',

                data: { emoji },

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
