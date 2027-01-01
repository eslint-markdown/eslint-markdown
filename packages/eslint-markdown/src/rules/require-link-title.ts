/**
 * @fileoverview Rule to enforce the use of title attribute for links.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Definition } from 'mdast';
import { normalizeIdentifier } from 'micromark-util-normalize-identifier';
import type { Position } from 'unist';
import { getElementsByTagName, isAutolink } from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `require-link-title` rule.
 */
type RuleOptions = [
  {
    /**
     * When specified, specific definitions are allowed if they match one of the identifiers in this array.
     *
     * This is useful for ignoring definitions that are intentionally left without titles, such as comments or placeholders.
     * @see https://eslint-markdown.lumir.page/docs/rules/require-link-title#allowdefinitions
     * @default ['//']
     */
    allowDefinitions: string[];
  },
];
type MessageIds = 'requireLinkTitle';

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce the use of title attribute for links',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('require-link-title'),
      recommended: false,
      stylistic: false,
    },

    schema: [
      {
        type: 'object',
        properties: {
          allowDefinitions: {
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
        allowDefinitions: ['//'],
      },
    ],

    messages: {
      requireLinkTitle: 'Links should have a title attribute.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const allowDefinitions = new Set(
      context.options[0].allowDefinitions.map(identifier =>
        normalizeIdentifier(identifier).toLowerCase(),
      ),
    );

    const linkReferenceIdentifiers = new Set<string>();
    const definitions = new Set<Definition>();

    /** @param loc Location to report. */
    function report(loc: Position) {
      context.report({
        loc,
        messageId: 'requireLinkTitle',
      });
    }

    return {
      link(node) {
        // Exclude auto-link literals like `<https://example.com>` or `https://example.com`
        if (!isAutolink(node, sourceCode) && !node.title) {
          report(sourceCode.getLoc(node));
        }
      },

      html(node) {
        const [nodeStartOffset] = sourceCode.getRange(node);
        const html = sourceCode.getText(node);

        for (const { attrs, sourceCodeLocation } of getElementsByTagName(html, 'a')) {
          if (!sourceCodeLocation?.startTag || !sourceCodeLocation.attrs?.href) {
            continue;
          }

          let needsTitle = true;

          for (const { name, value } of attrs) {
            if (name === 'title' && value) {
              needsTitle = false;
              break;
            }

            if (name === 'aria-hidden' && value.toLowerCase() === 'true') {
              needsTitle = false;
              break;
            }
          }

          if (needsTitle) {
            report({
              start: sourceCode.getLocFromIndex(
                nodeStartOffset + sourceCodeLocation.startTag.startOffset,
              ),
              end: sourceCode.getLocFromIndex(
                nodeStartOffset + sourceCodeLocation.startTag.endOffset,
              ),
            });
          }
        }
      },

      linkReference(node) {
        linkReferenceIdentifiers.add(node.identifier);
      },

      definition(node) {
        if (allowDefinitions.has(node.identifier)) return;

        definitions.add(node);
      },

      'root:exit'() {
        for (const definition of definitions) {
          if (linkReferenceIdentifiers.has(definition.identifier) && !definition.title) {
            report(sourceCode.getLoc(definition));
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
