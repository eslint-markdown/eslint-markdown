/**
 * @fileoverview Rule to disallow blank lines between consecutive blockquotes.
 * @see https://github.com/DavidAnson/markdownlint/blob/v0.41.1/lib/md028.mjs
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Blockquote, FootnoteDefinition, ListItem, Root } from 'mdast';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `no-blockquote-blank-line` rule.
 */
type RuleOptions = [];
type MessageIds = 'noBlockquoteBlankLine';

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Disallow blank lines between consecutive blockquotes',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('no-blockquote-blank-line'),
      recommended: true,
      stylistic: false,
    },

    messages: {
      noBlockquoteBlankLine: 'Blank line between consecutive blockquotes is not allowed.',
    },
  },

  create(context) {
    const { sourceCode } = context;

    return {
      'root, blockquote, listItem, footnoteDefinition'(
        node: Root | Blockquote | ListItem | FootnoteDefinition,
      ) {
        const { children } = node;

        for (let i = 1; i < children.length; i++) {
          const prevNode = children[i - 1];
          const currNode = children[i];

          if (prevNode.type !== 'blockquote' || currNode.type !== 'blockquote') {
            continue;
          }

          const prevEndLine = sourceCode.getLoc(prevNode).end.line;
          const currStartLine = sourceCode.getLoc(currNode).start.line;

          for (let line = prevEndLine + 1; line < currStartLine; line++) {
            context.report({
              loc: {
                start: {
                  line,
                  column: 1,
                },
                end: {
                  line: line + 1,
                  column: 1,
                },
              },

              messageId: 'noBlockquoteBlankLine',
            });
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
