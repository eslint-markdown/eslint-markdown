/**
 * @fileoverview Rule to disallow double consecutive punctuation in text.
 * @author lumir(lumirlumir)
 */

/*
 * NOTE: By default, this rule reports only ASCII punctuation and does not support
 * reporting non-ASCII punctuation such as `。`, `，`, `；`, `：`, `！`, and `？`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { escapeStringRegexp, normalizeRegexPattern } from '../core/utils/index.js';
import {
  URL_RULE_DOCS,
  asciiPunctuationWithQuestionMark,
  asciiPunctuationRegex,
  escapedTrailingBackslashRegex,
  gemojiRegex as originalGemojiRegex,
  htmlEntityRegex as originalHtmlEntityRegex,
} from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-double-punctuation` rule.
 */
type RuleOptions = [
  {
    /**
     * When `allow` is specified, the listed two-character punctuation patterns are ignored by this rule.
     *
     * This is useful when punctuation such as `!!` or `?!` is intentionally used for tone or emphasis instead of being treated as a typo.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-double-punctuation#allow
     * @default []
     */
    allow: string[];
    /**
     * When `allowTerms` is specified, text matching the listed patterns is ignored by this rule.
     * This is useful when terms such as `etc.;` are intentionally used instead of being treated as a typo.
     * String patterns must be non-empty.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-double-punctuation#allowterms
     * @default []
     */
    allowTerms: (RegExp | string)[];
    /**
     * Specifies the characters that are treated as punctuation by this rule.
     *
     * The configured array replaces the default punctuation characters. Each item must be a single character, and at least one character is required.
     *
     * NOTE: Spaces, tabs, line feeds, carriage returns, and backslashes are not allowed.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-double-punctuation#punctuation
     * @default ['.', ',', ';', ':', '!', '?']
     */
    punctuation: string[];
  },
];
type MessageIds =
  'noDoublePunctuation' | 'suggestReplaceWithLeft' | 'suggestReplaceWithRight';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const gemojiRegex = new RegExp(originalGemojiRegex.source, 'g');

const htmlEntityRegex = new RegExp(originalHtmlEntityRegex.source, 'g');

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow double consecutive punctuation in text',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-double-punctuation'),
      recommended: false,
      stylistic: false,
    },

    fixable: 'code',

    hasSuggestions: true,

    schema: [
      {
        type: 'object',
        properties: {
          allow: {
            type: 'array',
            items: {
              type: 'string',
              minLength: 2,
              maxLength: 2,
            },
            uniqueItems: true,
          },
          allowTerms: {
            type: 'array',
            items: {
              oneOf: [
                { type: 'object', additionalProperties: false },
                { type: 'string', minLength: 1 },
              ],
            },
            uniqueItems: true,
          },
          punctuation: {
            type: 'array',
            items: {
              type: 'string',
              minLength: 1,
              maxLength: 1,
              pattern: String.raw`^[^ \t\r\n\\]+$`,
            },
            minItems: 1,
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        allow: [],
        allowTerms: [],
        punctuation: [...asciiPunctuationWithQuestionMark],
      },
    ],

    messages: {
      noDoublePunctuation: 'Double punctuation mark `{{ punctuation }}` is not allowed.',
      suggestReplaceWithLeft:
        'Replace `{{ punctuation }}` with the left punctuation mark `{{ leftPunctuation }}`.',
      suggestReplaceWithRight:
        'Replace `{{ punctuation }}` with the right punctuation mark `{{ rightPunctuation }}`.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ allow, allowTerms: allowTermsOption, punctuation: punctuationOption }] =
      context.options;
    const allowTerms = allowTermsOption.map(pattern => {
      const regex = normalizeRegexPattern(pattern);
      return new RegExp(
        regex.source,
        regex.flags.includes('g') ? regex.flags : `${regex.flags}g`,
      );
    });
    const escapedPunctuation = escapeStringRegexp(punctuationOption.join(''));
    const doublePunctuationRegex = new RegExp(
      `(?:^|(?<=[^${escapedPunctuation}]))[${escapedPunctuation}]{2}(?:$|(?=[^${escapedPunctuation}]))`,
      'gu',
    );

    return {
      text(node) {
        const [nodeStartOffset] = sourceCode.getRange(node);
        const text = sourceCode.getText(node);
        const masked = text.split('');

        // Match the original text and mask without changing source offsets.
        for (const regex of [gemojiRegex, htmlEntityRegex, ...allowTerms]) {
          for (const match of text.matchAll(regex)) {
            masked.fill(' ', match.index, match.index + match[0].length);
          }
        }

        const matches = masked.join('').matchAll(doublePunctuationRegex);

        for (const match of matches) {
          const punctuation = match[0];
          const [leftPunctuation, rightPunctuation] = punctuation;

          if (
            allow.includes(punctuation) ||
            // The preceding backslash is an escape only when the punctuation is escapable.
            (asciiPunctuationRegex.test(leftPunctuation) &&
              escapedTrailingBackslashRegex.test(text.slice(0, match.index)))
          ) {
            continue;
          }

          const startOffset = nodeStartOffset + match.index;
          const endOffset = startOffset + punctuation.length;
          const violation = {
            loc: {
              start: sourceCode.getLocFromIndex(startOffset),
              end: sourceCode.getLocFromIndex(endOffset),
            },

            data: {
              punctuation,
            },

            messageId: 'noDoublePunctuation',
          } as const;

          if (leftPunctuation === rightPunctuation) {
            context.report({
              ...violation,

              fix(fixer) {
                return fixer.replaceTextRange([startOffset, endOffset], leftPunctuation);
              },
            });
          } else {
            context.report({
              ...violation,

              suggest: [
                {
                  messageId: 'suggestReplaceWithLeft',

                  data: {
                    punctuation,
                    leftPunctuation,
                  },

                  fix(fixer) {
                    return fixer.replaceTextRange(
                      [startOffset, endOffset],
                      leftPunctuation,
                    );
                  },
                },
                {
                  messageId: 'suggestReplaceWithRight',

                  data: {
                    punctuation,
                    rightPunctuation,
                  },

                  fix(fixer) {
                    return fixer.replaceTextRange(
                      [startOffset, endOffset],
                      rightPunctuation,
                    );
                  },
                },
              ],
            });
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
