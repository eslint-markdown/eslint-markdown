/**
 * @fileoverview Rule to require blank lines around selected elements.
 * @author 이규환(lee-kyu-hwan)
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { MarkdownRuleVisitor } from '@eslint/markdown';
import type { List, Table, ThematicBreak } from 'mdast';
import type { Point } from 'unist';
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

const SELECTORS = ['list', 'table', 'thematicBreak'] as const;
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

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Require blank lines around selected elements',
      dialects: ['CommonMark', 'GFM'],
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
      // Intentionally allow an empty selector list, matching the behavior of `no-restricted-syntax`.
      minItems: 0,
      uniqueItems: true,
    },

    defaultOptions: [],

    messages: {
      above: '`{{ selector }}` should be surrounded by {{ above }} blank line(s) above.',
      below: '`{{ selector }}` should be surrounded by {{ below }} blank line(s) below.',
    },
  },

  create(context) {
    const { options, sourceCode } = context;
    const { lines } = sourceCode;
    const normalizedOptions: RuleOptions = options.length ? options : [...SELECTORS];

    let blockquoteDepth = -1; // NOTE: Depth `0` is the first blockquote level, which is the top level.

    const selectorConfig: Record<
      Selector,
      {
        selector: string;
        getStart: (start: Point) => Point;
        getEnd: (end: Point) => Point;
      }
    > = {
      list: {
        selector: 'list:not(list list)', // Skip checking nested lists.
        getStart(start) {
          return start;
        },
        getEnd(end) {
          // A list's source range can include trailing blank lines with blockquote markers.
          let point = end;

          while (isBlankLine(lines[point.line - 1], blockquoteDepth)) {
            const line = point.line - 1;
            point = { line, column: lines[line - 1].length + 1 };
          }

          return point;
        },
      },
      table: {
        selector: 'table',
        getStart(start) {
          return start;
        },
        getEnd(end) {
          return end;
        },
      },
      thematicBreak: {
        selector: 'thematicBreak',
        getStart(start) {
          return start;
        },
        getEnd(end) {
          return end;
        },
      },
    } as const;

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

    // ESLint merges default options by index. Apply the defaults only when no selectors were supplied.
    return normalizedOptions.reduce((listeners, option) => {
      const {
        selector,
        above = 1,
        below = 1,
      } = typeof option === 'string' ? { selector: option } : option;
      const config = selectorConfig[selector];

      listeners[config.selector] = (node: List | Table | ThematicBreak) => {
        const { start: nodeStart, end: nodeEnd } = sourceCode.getLoc(node);

        // ------------------------------------------------------------------------
        // 1. Check blank lines above the selected element.
        // ------------------------------------------------------------------------

        if (above !== false) {
          const start = config.getStart(nodeStart);
          const nodeStartLineIndex = start.line - 1;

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
          const end = config.getEnd(nodeEnd);
          const nodeEndLineIndex = end.line - 1;

          for (
            let i = nodeEndLineIndex + 1; // Start checking from the line below the selected element.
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
