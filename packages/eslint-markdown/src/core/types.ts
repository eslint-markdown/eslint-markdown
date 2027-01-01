/**
 * @fileoverview Define common types.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { RuleConfig } from '@eslint/core';
import type {
  MarkdownRuleDefinition,
  MarkdownRuleDefinitionTypeOptions,
  MarkdownRuleVisitor,
} from '@eslint/markdown';
import type { RuleOptionsMap } from '../rules/index.js';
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
 * Make defaulted properties optional while preserving the option tuple.
 */
export type PartialOptions<T extends unknown[]> = {
  [Index in keyof T]: Partial<T[Index]>;
};

/**
 * Rule configurations for the namespace used to register `eslint-markdown`.
 */
export type Rules<Prefix extends string = 'md'> = {
  [Name in keyof RuleOptionsMap as `${Prefix}/${Name}`]?: RuleConfig<
    RuleOptionsMap[Name]
  >;
};

// With strict null checks but no exact optional properties, optional entries
// include `undefined`, which conflicts with the string index in `RulesConfig`.
export type DefaultRules = { rule: undefined } extends { rule?: never }
  ? Rules<never>
  : Rules;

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
