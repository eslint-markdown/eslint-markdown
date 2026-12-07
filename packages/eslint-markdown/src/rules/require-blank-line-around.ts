/**
 * @fileoverview Rule to require blank lines around selected elements.
 * @author 이규환(lee-kyu-hwan)
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { MarkdownRuleVisitor } from '@eslint/markdown';
import type { Table } from 'mdast';
import { isBlankLine } from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

type Selector = (typeof SELECTORS)[number];
/**
 * Options for the `require-blank-line-around` rule.
 */
type RuleOptions = (
  | Selector
  | {
      /**
       * An AST selector matching the Markdown nodes to check.
       */
      selector: Selector;
      /**
       * Require a specific number of blank lines above each selected element.
       * @default 1
       */
      above?: number | false;
      /**
       * Require a specific number of blank lines below each selected element.
       * @default 1
       */
      below?: number | false;
    }
)[];
type MessageIds = 'above' | 'below';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const SELECTORS = ['table'] as const;
const SELECTOR_SCHEMA = { enum: [...SELECTORS] };
const BLANK_LINE_COUNT_SCHEMA = {
  oneOf: [{ enum: [false] }, { type: 'integer' as const, minimum: 1 }],
};

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/gfm'],

    docs: {
      description: 'Require blank lines around selected elements',
      dialects: ['GFM'],
      url: URL_RULE_DOCS('require-blank-line-around'),
      recommended: false,
      stylistic: true,
    },

    schema: {
      type: 'array',
      items: {
        oneOf: [
          SELECTOR_SCHEMA,
          {
            type: 'object',
            properties: {
              selector: SELECTOR_SCHEMA,
              above: BLANK_LINE_COUNT_SCHEMA,
              below: BLANK_LINE_COUNT_SCHEMA,
            },
            required: ['selector'],
            additionalProperties: false,
          },
        ],
      },
      minItems: 1,
      uniqueItems: true,
    },

    defaultOptions: [...SELECTORS],

    messages: {
      above: '`{{ selector }}` should be surrounded by {{ above }} blank line(s) above.',
      below: '`{{ selector }}` should be surrounded by {{ below }} blank line(s) below.',
    },
  },

  create(context) {
    const { options, sourceCode } = context;
    const { lines } = sourceCode;

    let blockquoteDepth = -1; // NOTE: Depth `0` is the first blockquote level, which is the top level.

    const blockquoteListeners: MarkdownRuleVisitor = {
      blockquote() {
        // When entering a `blockquote` node, increase the depth.
        blockquoteDepth++;
      },

      'blockquote:exit'() {
        // When exiting a `blockquote` node, decrease the depth.
        blockquoteDepth--;
      },
    };

    return options.reduce((listeners, option) => {
      const {
        selector,
        above = 1,
        below = 1,
      } = typeof option === 'string' ? { selector: option } : option;

      listeners[selector] = (node: Table) => {
        const { start, end } = sourceCode.getLoc(node);
        const nodeStartLineIndex = start.line - 1;
        const nodeEndLineIndex = end.line - 1;

        // ------------------------------------------------------------------------
        // 1. Check blank lines above the selected element.
        // ------------------------------------------------------------------------

        if (above !== false) {
          for (
            let i = nodeStartLineIndex - 1; // Start checking from the line above the selected element.
            i >= nodeStartLineIndex - above; // Check up to the specified number of blank lines.
            i-- // Move upwards through the lines.
          ) {
            const line = lines[i];

            // If the line is `undefined`, it means we've reached the beginning of the file.
            if (line === undefined) {
              break;
            }

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            // Only the first line of the selected element is reported.
            context.report({
              loc: {
                start,
                end: {
                  line: start.line,
                  column: lines[nodeStartLineIndex].length + 1,
                },
              },

              messageId: 'above',

              data: {
                selector,
                above,
              },
            });

            // No need to check further once we've found a non-blank line.
            break;
          }
        }

        // ------------------------------------------------------------------------
        // 2. Check blank lines below the selected element.
        // ------------------------------------------------------------------------

        if (below !== false) {
          for (
            let i = nodeEndLineIndex + 1; // Start checking from the line below the table.
            i <= nodeEndLineIndex + below; // Check up to the specified number of blank lines.
            i++ // Move downwards through the lines.
          ) {
            const line = lines[i];

            // If the line is `undefined`, it means we've reached the end of the file.
            if (line === undefined) {
              break;
            }

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            context.report({
              // Report the last line of the selected element.
              loc: {
                start: {
                  line: end.line,
                  column: 1,
                },
                end,
              },

              messageId: 'below',

              data: {
                selector,
                below,
              },
            });

            // No need to check further once we've found a non-blank line.
            break;
          }
        }
      };

      return listeners;
    }, blockquoteListeners);
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
