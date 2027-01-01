/**
 * @fileoverview Define common types.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type {
  MarkdownRuleDefinition,
  MarkdownRuleDefinitionTypeOptions,
  MarkdownRuleVisitor,
} from '@eslint/markdown';
import type { Newline } from './utils/get-newline.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Keeps inferred context types nameable without exposing Markdown's internal types.
 *
 * NOTE: This type supports compatibility with ESLint v9 and v10.
 * Reevaluate whether it is still needed when ESLint v9 support is dropped.
 */
export type RuleContext<Options extends Partial<MarkdownRuleDefinitionTypeOptions>> =
  Omit<Parameters<MarkdownRuleDefinition<Options>['create']>[0], never>;

/**
 * Represents a rule module with specific rule options and message IDs.
 * @template RuleOptions The rule options.
 * @template MessageIds The message IDs.
 */
export interface RuleModule<
  RuleOptions extends MarkdownRuleDefinitionTypeOptions['RuleOptions'],
  MessageIds extends MarkdownRuleDefinitionTypeOptions['MessageIds'],
> extends MarkdownRuleDefinition<{
  RuleOptions: RuleOptions;
  MessageIds: MessageIds;
  ExtRuleDocs: Partial<{
    /**
     * Indicates whether this rule is part of the stylistic configuration.
     */
    stylistic: boolean;
  }>;
}> {
  create(
    context: RuleContext<{ RuleOptions: RuleOptions; MessageIds: MessageIds }>,
  ): MarkdownRuleVisitor;
}

/**
 * Represents a range of characters in the source.
 */
export type SourceRange = [number, number];

/**
 * Shared settings for `eslint-markdown` rules.
 */
export interface Settings {
  /**
   * The newline to insert in fixes and suggestions.
   * @default 'LF'
   */
  newline?: Newline;
}
