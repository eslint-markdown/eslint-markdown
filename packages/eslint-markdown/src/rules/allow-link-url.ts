/**
 * @fileoverview Rule to enforce the use of allowed or disallowed URLs for links.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Definition } from 'mdast';
import { normalizeIdentifier } from 'micromark-util-normalize-identifier';
import type { Position } from 'unist';
import {
  getElementsByTagName,
  normalizeRegexPattern,
  testRegexStateless,
} from '../core/utils/index.js';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { PartialOptions, RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `allow-link-url` rule.
 */
type RuleOptions = [
  {
    /**
     * Allowed URLs act like a ***whitelist***.
     *
     * Only those written on the whitelist **can** pass through.
     * @see https://eslint-markdown.lumir.page/docs/rules/allow-link-url#allowurls
     * @default [new RegExp('.*', 'u')] // But as a regex literal.
     */
    allowUrls: (RegExp | string)[];
    /**
     * On the contrary, disallowed URLs act like a ***blacklist***.
     *
     * Only those written on the blacklist **cannot** pass through.
     * @see https://eslint-markdown.lumir.page/docs/rules/allow-link-url#disallowurls
     * @default []
     */
    disallowUrls: (RegExp | string)[];
    /**
     * When specified, specific definitions are allowed if they match one of the identifiers in this array.
     *
     * This is useful for ignoring definitions that are intentionally left, such as comments or placeholders.
     * @see https://eslint-markdown.lumir.page/docs/rules/allow-link-url#allowdefinitions
     * @default ['//']
     */
    allowDefinitions: string[];
  },
];
type MessageIds = 'allowLinkUrl' | 'disallowLinkUrl' | 'emptyAllowLinkUrl';

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export type Options = PartialOptions<RuleOptions>;

export default {
  meta: {
    type: 'problem',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce the use of allowed or disallowed URLs for links',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('allow-link-url'),
      recommended: false,
      stylistic: false,
    },

    schema: [
      {
        type: 'object',
        properties: {
          allowUrls: {
            type: 'array',
            items: {
              oneOf: [
                { type: 'object', additionalProperties: false },
                { type: 'string', minLength: 1 },
              ],
            },
            uniqueItems: true,
          },
          disallowUrls: {
            type: 'array',
            items: {
              oneOf: [
                { type: 'object', additionalProperties: false },
                { type: 'string', minLength: 1 },
              ],
            },
            uniqueItems: true,
          },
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
        allowUrls: [/.*/u],
        disallowUrls: [],
        allowDefinitions: ['//'],
      },
    ],

    messages: {
      allowLinkUrl:
        'The URL `{{ url }}` is not in the list of allowed URLs. (Allow: {{ patterns }}).',
      disallowLinkUrl:
        'The URL `{{ url }}` is in the list of disallowed URLs. (Disallow: {{ patterns }}).',
      emptyAllowLinkUrl:
        'The URL `{{ url }}` is not allowed because the list of allowed URLs is empty.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [
      {
        allowUrls: allowUrlsOption,
        disallowUrls: disallowUrlsOption,
        allowDefinitions: allowDefinitionsOption,
      },
    ] = context.options;

    const allowUrls = allowUrlsOption.map(normalizeRegexPattern);
    const disallowUrls = disallowUrlsOption.map(normalizeRegexPattern);
    const allowDefinitions = new Set(
      allowDefinitionsOption.map(identifier =>
        normalizeIdentifier(identifier).toLowerCase(),
      ),
    );

    const links = new Set<{ loc: Position; url: string }>();
    const linkReferenceIdentifiers = new Set<string>();
    const definitions = new Set<Definition>();

    return {
      link(node) {
        links.add({
          loc: sourceCode.getLoc(node),
          url: node.url,
        });
      },

      html(node) {
        const [nodeStartOffset] = sourceCode.getRange(node);
        const html = sourceCode.getText(node);

        for (const { attrs, sourceCodeLocation } of getElementsByTagName(html, 'a')) {
          for (const { name, value } of attrs) {
            if (name === 'href' && sourceCodeLocation?.attrs) {
              links.add({
                loc: {
                  start: sourceCode.getLocFromIndex(
                    nodeStartOffset + sourceCodeLocation.attrs.href.startOffset,
                  ),
                  end: sourceCode.getLocFromIndex(
                    nodeStartOffset + sourceCodeLocation.attrs.href.endOffset,
                  ),
                },
                url: value,
              });
            }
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
          if (linkReferenceIdentifiers.has(definition.identifier)) {
            links.add({
              loc: sourceCode.getLoc(definition),
              url: definition.url,
            });
          }
        }

        /*
         * The `some` method returns `true` if any element in the array satisfies the given condition.
         * In the case of an empty array, there are no elements to satisfy the condition, so the method returns `false`.
         * Therefore, calling the `some` method on an empty array will always return `false`.
         */

        for (const { loc, url } of links) {
          if (allowUrls.length === 0) {
            context.report({
              loc,
              messageId: 'emptyAllowLinkUrl',
              data: {
                url,
              },
            });
          } else if (!allowUrls.some(regex => testRegexStateless(regex, url))) {
            context.report({
              loc,
              messageId: 'allowLinkUrl',
              data: {
                url,
                patterns: allowUrls.map(regex => `\`${regex}\``).join(', '),
              },
            });
          }

          if (disallowUrls.some(regex => testRegexStateless(regex, url))) {
            context.report({
              loc,
              messageId: 'disallowLinkUrl',
              data: {
                url,
                patterns: disallowUrls.map(regex => `\`${regex}\``).join(', '),
              },
            });
          }
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
