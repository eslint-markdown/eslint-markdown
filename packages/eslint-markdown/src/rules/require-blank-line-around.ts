/**
 * @fileoverview Rule to require blank lines around selected elements.
 * @author 이규환(lee-kyu-hwan)
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { MarkdownRuleVisitor } from '@eslint/markdown';
import type { Code, Heading, List, Table, ThematicBreak } from 'mdast';
import type { Math } from 'mdast-util-math';
import type { Point, Position } from 'unist';
import { getCodeStyle, isBlankLine } from '../core/utils/index.js';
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
       * @see https://eslint-markdown.lumir.page/docs/rules/require-blank-line-around#options
       */
      selector: Selector;
      /**
       * Require a specific number of blank lines above each selected element.
       * @see https://eslint-markdown.lumir.page/docs/rules/require-blank-line-around#options
       * @default 1
       */
      above?: number | false;
      /**
       * Require a specific number of blank lines below each selected element.
       * @see https://eslint-markdown.lumir.page/docs/rules/require-blank-line-around#options
       * @default 1
       */
      below?: number | false;
      /**
       * Check for blank lines between front matter and the selected element.
       * @see https://eslint-markdown.lumir.page/docs/rules/require-blank-line-around#options
       * @default false
       */
      checkAfterFrontmatter?: boolean;
    }
)[];
type MessageIds = 'above' | 'below';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

const BASE_SELECTORS = [
  'code',
  'heading',
  'list',
  'math',
  'table',
  'thematicBreak',
] as const;
const HEADING_DEPTHS = [1, 2, 3, 4, 5, 6] as const satisfies Heading['depth'][];
const ESQUERY_OPERATORS = ['=', '<', '<=', '>', '>='] as const;
const HEADING_DEPTH_SELECTORS = ESQUERY_OPERATORS.flatMap(operator =>
  HEADING_DEPTHS.map(depth => `heading[depth${operator}${depth}]` as const),
);
const SELECTORS = [...BASE_SELECTORS, ...HEADING_DEPTH_SELECTORS] as const;
const SELECTOR_SCHEMA = { enum: [...SELECTORS] };
const BLANK_LINE_COUNT_SCHEMA = {
  oneOf: [{ enum: [false] }, { type: 'integer' as const, minimum: 1 }],
};

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = RuleOptions;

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
              checkAfterFrontmatter: { type: 'boolean' },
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
      above:
        '`{{ selector }}` should be surrounded by {{ above }} blank line{{ s }} above.',
      below:
        '`{{ selector }}` should be surrounded by {{ below }} blank line{{ s }} below.',
    },
  },

  create(context) {
    const { languageOptions, options, sourceCode } = context;
    const { lines } = sourceCode;
    const normalizedOptions: RuleOptions = options.length ? options : [...BASE_SELECTORS];

    let blockquoteDepth = -1; // NOTE: Depth `0` is the first blockquote level, which is the top level.

    function getCodeFenceChar({ line, column }: Point) {
      return lines[line - 1][column - 1];
    }

    const selectorConfig: Partial<
      Record<
        Selector,
        {
          selector?: string;
          getStartLoc?: (start: Point) => Position;
          getEndLoc?: (end: Point) => Position;
        }
      >
    > = {
      code: {
        getStartLoc(start) {
          // Report only the opening fence, excluding the info string.
          let { column } = start;

          while (lines[start.line - 1][column - 1] === getCodeFenceChar(start)) {
            column++;
          }

          return { start, end: { line: start.line, column } };
        },
      },
      list: {
        selector: 'list:not(list list)', // Skip checking nested lists.
        getEndLoc(end) {
          // A list's source range can include trailing blank lines with blockquote markers.
          let point = end;

          while (isBlankLine(lines[point.line - 1], blockquoteDepth)) {
            const line = point.line - 1;
            point = { line, column: lines[line - 1].length + 1 };
          }

          return { start: { line: point.line, column: 1 }, end: point };
        },
      },
    };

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
        checkAfterFrontmatter = false,
      } = typeof option === 'string' ? { selector: option } : option;
      const config = selectorConfig[selector];

      listeners[config?.selector ?? selector] = (
        node: Code | Heading | List | Math | Table | ThematicBreak,
      ) => {
        const { start: nodeStart, end: nodeEnd } = sourceCode.getLoc(node);

        // ------------------------------------------------------------------------
        // 1. Skip indented code blocks.
        // ------------------------------------------------------------------------

        // Like markdownlint's MD031, only check fenced code blocks.
        if (
          node.type === 'code' &&
          getCodeStyle(getCodeFenceChar(nodeStart)) === 'indent'
        ) {
          return;
        }

        // ------------------------------------------------------------------------
        // 2. Check blank lines above the selected element.
        // ------------------------------------------------------------------------

        if (above !== false) {
          const loc = config?.getStartLoc?.(nodeStart) ?? {
            start: nodeStart,
            end: { line: nodeStart.line, column: lines[nodeStart.line - 1].length + 1 },
          };
          const nodeStartLineIndex = loc.start.line - 1;

          const [firstChild] = sourceCode.ast.children;
          const firstLineIndex =
            !checkAfterFrontmatter && firstChild.type === languageOptions.frontmatter
              ? sourceCode.getLoc(firstChild).end.line
              : 0;

          for (
            let i = nodeStartLineIndex - 1; // Start checking from the line above the selected element.
            i >= nodeStartLineIndex - above; // Check up to the specified number of blank lines.
            i-- // Move upwards through the lines.
          ) {
            // Stop at the start of the file or just after front matter.
            if (i < firstLineIndex) {
              break;
            }

            const line = lines[i];

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            context.report({
              loc,

              messageId: 'above',

              data: {
                selector,
                above,
                s: above === 1 ? '' : 's',
              },
            });

            // No need to check further once we've found a non-blank line.
            break;
          }
        }

        // ------------------------------------------------------------------------
        // 3. Check blank lines below the selected element.
        // ------------------------------------------------------------------------

        if (below !== false) {
          const loc = config?.getEndLoc?.(nodeEnd) ?? {
            start: { line: nodeEnd.line, column: 1 },
            end: nodeEnd,
          };
          const nodeEndLineIndex = loc.end.line - 1;

          for (
            let i = nodeEndLineIndex + 1; // Start checking from the line below the selected element.
            i <= nodeEndLineIndex + below; // Check up to the specified number of blank lines.
            i++ // Move downwards through the lines.
          ) {
            // Stop at the end of the file.
            if (i >= lines.length) {
              break;
            }

            const line = lines[i];

            // If the line is blank, continue checking the next line. If it's not blank, report the issue.
            if (isBlankLine(line, blockquoteDepth)) {
              continue;
            }

            context.report({
              loc,

              messageId: 'below',

              data: {
                selector,
                below,
                s: below === 1 ? '' : 's',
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
