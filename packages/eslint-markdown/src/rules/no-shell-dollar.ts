/**
 * @fileoverview Rule to disallow dollar signs before commands without showing output.
 * @author Marry(uncoolclub)
 * @see https://github.com/DavidAnson/markdownlint/blob/v0.41.1/lib/md014.mjs
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { getCodeStyle, isBlankLine } from '../core/utils/index.js';
import {
  URL_RULE_DOCS,
  escapedTrailingBackslashRegex,
  lineEndingRegex,
} from '../core/constants.js';
import type { PartialOptions, RuleModule, SourceRange } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-shell-dollar` rule.
 */
type RuleOptions = [
  {
    /**
     * An array of code block language identifiers to skip.
     * @see https://eslint-markdown.lumir.page/docs/rules/no-shell-dollar#skipcode
     * @default []
     */
    skipCode: string[];
  },
];
type MessageIds = 'noShellDollar';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const dollarCommandRegex = /^[ \t]*\$[ \t]+/u;
const promptRegex = /\$[ \t]+/u;

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow dollar signs before commands without showing output',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-shell-dollar'),
      recommended: false,
      stylistic: false,
    },

    fixable: 'code',

    schema: [
      {
        type: 'object',
        properties: {
          skipCode: {
            type: 'array',
            items: {
              type: 'string',
            },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        skipCode: [],
      },
    ],

    messages: {
      noShellDollar:
        'Dollar sign should not be used before commands without showing output.',
    },
  },

  create(context) {
    const {
      sourceCode,
      sourceCode: { lines },
    } = context;
    const [{ skipCode }] = context.options;

    return {
      code(node) {
        if (node.lang && skipCode.includes(node.lang)) {
          // Early return if the code block's language is in the skip list.
          return;
        }

        const { start } = sourceCode.getLoc(node);
        const promptRanges: SourceRange[] = [];
        const firstCodeLine = // A fenced code block starts its content on the second line, so its opening fence is skipped.
          getCodeStyle(lines[start.line - 1][start.column - 1]) === 'indent'
            ? start.line
            : start.line + 1;

        let isPreviousLineContinues = false;

        for (const [index, codeLine] of node.value.split(lineEndingRegex).entries()) {
          if (isBlankLine(codeLine)) {
            isPreviousLineContinues = false;
            continue;
          }

          if (!isPreviousLineContinues) {
            if (!dollarCommandRegex.test(codeLine)) {
              return;
            }

            // `Code#value` drops container markers and expands partial tabs, so find the prompt in the original line.
            const line = firstCodeLine + index;
            const match = promptRegex.exec(lines[line - 1])!; // `dollarCommandRegex` match guarantees this will succeed.

            const startOffset = sourceCode.getIndexFromLoc({
              line,
              column: match.index + 1,
            });
            const endOffset = startOffset + match[0].length;

            promptRanges.push([startOffset, endOffset]);
          }

          isPreviousLineContinues = escapedTrailingBackslashRegex.test(codeLine);
        }

        for (const [startOffset, endOffset] of promptRanges) {
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(startOffset),
              end: sourceCode.getLocFromIndex(endOffset),
            },

            messageId: 'noShellDollar',

            fix(fixer) {
              return fixer.removeRange([startOffset, endOffset]);
            },
          });
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
