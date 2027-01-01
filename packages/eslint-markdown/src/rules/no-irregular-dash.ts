/**
 * @fileoverview Rule to disallow irregular dash.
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
 * Options for the `no-irregular-dash` rule.
 */
type RuleOptions = [
  {
    /**
     * When specified, specific irregular dash characters are allowed if they match one of the characters in this array.
     *
     * This is useful for ignoring certain irregular dashes that are intentionally used in the document.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#allow
     * @default []
     */
    allow: string[];
    /**
     * An object where the **key** is an irregular dash character and the **value** is the string that replaces it.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#override
     * @default {}
     */
    override: Record<string, string>;
    /**
     * `true` allows irregular dashes in all code blocks, while `string[]` allows irregular dashes only in code blocks for the specified languages.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#skipcode
     * @default true
     */
    skipCode: boolean | string[];
    /**
     * `true` allows irregular dashes in all inline code.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#skipinlinecode
     * @default true
     */
    skipInlineCode: boolean;
    /**
     * `true` allows irregular dashes in all math blocks.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#skipmath
     * @default true
     */
    skipMath: boolean;
    /**
     * `true` allows irregular dashes in all inline math.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-irregular-dash#skipinlinemath
     * @default true
     */
    skipInlineMath: boolean;
  },
];
type MessageIds = 'noIrregularDash';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const irregularDashes = [
  '\u2010',
  '\u2011',
  '\u2012',
  '\u2013',
  '\u2014',
  '\u2015',
  '\u2043',
  '\u2212',
  '\u23af',
  '\u2e3a',
  '\u2e3b',
  '\u30fc',
  '\ufe58',
  '\ufe63',
  '\uff0d',
] as const;

const irregularDashMap: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(irregularDashes.map(irregularDash => [irregularDash, '-'])),
);

const irregularDashRegex = new RegExp(`[${irregularDashes.join('')}]`, 'gu');

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow irregular dash',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-irregular-dash'),
      recommended: true,
      stylistic: false,
    },

    fixable: 'code',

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
          override: {
            type: 'object',
            properties: Object.fromEntries(
              irregularDashes.map(irregularDash => [irregularDash, { type: 'string' }]),
            ),
            additionalProperties: false,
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
        override: {},
        skipCode: true,
        skipInlineCode: true,
        skipMath: true,
        skipInlineMath: true,
      },
    ],

    messages: {
      noIrregularDash: 'Irregular dash `{{ irregularDash }}` is not allowed.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ allow, override, skipCode, skipInlineCode, skipMath, skipInlineMath }] =
      context.options;

    const skipRanges = new SkipRanges();

    const mergedIrregularDashMap = {
      ...irregularDashMap,
      ...override,
    };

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
        const matches = sourceCode.text.matchAll(irregularDashRegex);

        for (const match of matches) {
          const irregularDash = match[0];

          if (allow.includes(irregularDash)) continue;

          const startOffset = match.index;
          const endOffset = startOffset + irregularDash.length;

          if (skipRanges.includes(startOffset)) continue;

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(startOffset),
              end: sourceCode.getLocFromIndex(endOffset),
            },

            data: {
              irregularDash: `U+${irregularDash.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`,
            },

            messageId: 'noIrregularDash',

            fix(fixer) {
              return fixer.replaceTextRange(
                [startOffset, endOffset],
                mergedIrregularDashMap[irregularDash],
              );
            },
          });
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
