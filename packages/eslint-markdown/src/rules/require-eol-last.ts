/**
 * @fileoverview Rule to require or disallow a newline at the end of files.
 * @see https://github.com/eslint-stylistic/eslint-stylistic/blob/main/packages/eslint-plugin/rules/eol-last/eol-last.ts
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { URL_RULE_DOCS, lineEndingRegex } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `require-eol-last` rule.
 */
type RuleOptions = [
  'always' | 'never',
  {
    /**
     * The newline to insert when fixing a missing final newline.
     * @default 'LF'
     */
    newline: 'CR' | 'LF' | 'CRLF';
  },
];
type MessageIds = 'missing' | 'unexpected';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const newlines = {
  CR: '\r',
  LF: '\n',
  CRLF: '\r\n',
} as const;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Require or disallow a newline at the end of files',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('require-eol-last'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'whitespace',

    schema: [
      {
        enum: ['always', 'never'],
      },
      {
        type: 'object',
        properties: {
          newline: {
            enum: ['CR', 'LF', 'CRLF'],
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: ['always', { newline: 'LF' }],

    messages: {
      missing: 'Newline required at end of file but not found.',
      unexpected: 'Newline not allowed at end of file.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const { text } = sourceCode;
    const [mode, { newline }] = context.options;

    return {
      root() {
        const textLength = text.length;

        // Empty files do not need a final newline and always valid.
        if (!textLength) return;

        let newlineStartOffset = textLength;

        while (lineEndingRegex.test(text.charAt(newlineStartOffset - 1))) {
          newlineStartOffset--;
        }

        const hasFinalNewline = newlineStartOffset < textLength;

        if (mode === 'always' && !hasFinalNewline) {
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(textLength - 1),
              end: sourceCode.getLocFromIndex(textLength),
            },

            messageId: 'missing',

            fix(fixer) {
              return fixer.insertTextAfterRange([0, textLength], newlines[newline]);
            },
          });
        } else if (mode === 'never' && hasFinalNewline) {
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(newlineStartOffset),
              end: sourceCode.getLocFromIndex(textLength),
            },

            messageId: 'unexpected',

            fix(fixer) {
              return fixer.removeRange([newlineStartOffset, textLength]);
            },
          });
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
