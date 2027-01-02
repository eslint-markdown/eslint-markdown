/**
 * @fileoverview Type test for `index.ts`.
 */

/* eslint-disable -- Type test */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import plugin, { type Rules } from 'eslint-markdown';
import type { ESLint, Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import type {
  RulesConfig as MJSRulesConfig,
  SettingsConfig as MJSSettingsConfig,
} from '@eslint/core';
import type {
  RulesConfig as CJSRulesConfig,
  SettingsConfig as CJSSettingsConfig,
} from '@eslint/core' with {
  'resolution-mode': 'require',
};

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region plugin

plugin satisfies ESLint.Plugin;

// #endregion plugin
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region meta

plugin.meta.name satisfies 'eslint-markdown';
plugin.meta.namespace satisfies 'md';
plugin.meta.version satisfies string;

// #endregion meta
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region rules

type RuleName = keyof typeof plugin.rules;

({}) as (typeof plugin.rules)[RuleName]['meta']['type'] satisfies 'problem' | 'layout';
({}) as (typeof plugin.rules)[RuleName]['meta']['languages'] satisfies (
  'markdown/commonmark' | 'markdown/gfm'
)[];
({}) as (typeof plugin.rules)[RuleName]['meta']['docs']['description'] satisfies `${'Enforce' | 'Require' | 'Disallow'} ${string}`;
({}) as (typeof plugin.rules)[RuleName]['meta']['docs']['dialects'] satisfies (
  'CommonMark' | 'GFM'
)[];
({}) as (typeof plugin.rules)[RuleName]['meta']['docs']['url'] satisfies string;
({}) as (typeof plugin.rules)[RuleName]['meta']['docs']['recommended'] satisfies boolean;
({}) as (typeof plugin.rules)[RuleName]['meta']['docs']['stylistic'] satisfies boolean;
({}) as (typeof plugin.rules)[RuleName]['meta']['messages'] satisfies Record<
  string,
  string
>;

// @ts-expect-error -- Rule message IDs should remain specific to each rule.
plugin.rules['no-emoji'].meta.messages.unknownMessage;
// @ts-expect-error -- Dialects belong in `meta.docs`.
plugin.rules['no-emoji'].meta.dialects;

'allow-heading' satisfies RuleName;
'allow-image-url' satisfies RuleName;
'allow-link-url' satisfies RuleName;
'code-lang-shorthand' satisfies RuleName;
'consistent-code-style' satisfies RuleName;
'consistent-delete-style' satisfies RuleName;
'consistent-emphasis-style' satisfies RuleName;
'consistent-heading-style' satisfies RuleName;
'consistent-inline-code-style' satisfies RuleName;
'consistent-ordered-list-style' satisfies RuleName;
'consistent-strong-style' satisfies RuleName;
'consistent-thematic-break-style' satisfies RuleName;
'consistent-unordered-list-style' satisfies RuleName;
'no-consecutive-blank-line' satisfies RuleName;
'no-control-character' satisfies RuleName;
'no-curly-quote' satisfies RuleName;
'no-double-punctuation' satisfies RuleName;
'no-double-space' satisfies RuleName;
'no-emoji' satisfies RuleName;
'no-git-conflict-marker' satisfies RuleName;
'no-irregular-dash' satisfies RuleName;
'no-irregular-whitespace' satisfies RuleName;
'no-multiple-atx-heading-space' satisfies RuleName;
'no-multiple-blockquote-space' satisfies RuleName;
'no-multiple-link-space' satisfies RuleName;
'no-shell-dollar' satisfies RuleName;
'no-tab' satisfies RuleName;
'no-trailing-heading-punctuation' satisfies RuleName;
'no-url-trailing-slash' satisfies RuleName;
'require-blank-line-around' satisfies RuleName;
'require-capitalization' satisfies RuleName;
'require-eol-last' satisfies RuleName;
'require-heading-id' satisfies RuleName;
'require-image-title' satisfies RuleName;
'require-link-title' satisfies RuleName;

// @ts-expect-error -- Unknown rule names should remain invalid.
'unknown-rule' satisfies RuleName;

// #endregion rules
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region rule configurations

({}) as `md/${RuleName}` satisfies keyof Rules;
({}) as keyof Rules satisfies `md/${RuleName}`;
// Importing the plugin should not make Markdown rules required.
({ 'no-alert': 'error' }) satisfies Linter.RulesRecord;

({
  'md/allow-heading': ['error', { h1: { allow: [/^Title$/u] } }],
  'md/no-emoji': ['warn', { style: 'gemoji' }],
  'md/no-url-trailing-slash': 2,
  'md/require-eol-last': ['error', 'always', { newline: 'CRLF' }],
  'md/require-heading-id': ['error', 'always', { allowDepths: [1] }],
  'md/require-blank-line-around': ['error', 'code', { selector: 'heading' }],
}) satisfies Rules;

// @ts-expect-error -- The first option must still be 'always' or 'never'.
['error', 'sometimes', {}] satisfies Rules['md/require-heading-id'];
// @ts-expect-error -- Heading patterns must be strings or regular expressions.
['error', { h1: { allow: [1] } }] satisfies Rules['md/allow-heading'];
// @ts-expect-error -- Selector objects require a selector even when options have defaults.
({ 'md/require-blank-line-around': ['error', { above: 2 }] }) satisfies Rules;
// @ts-expect-error -- The ESM declarations must reject invalid styles.
({ 'md/no-emoji': ['error', { style: 'invalid' }] }) satisfies MJSRulesConfig;
// @ts-expect-error -- The CommonJS declarations must reject extra options.
({ 'md/no-url-trailing-slash': ['warn', {}] }) satisfies CJSRulesConfig;

type CustomRules = Rules<'customMd'>;

({ 'customMd/no-emoji': ['error', { style: 'emoji' }] }) satisfies CustomRules;
// @ts-expect-error -- Custom namespaces keep the same option types.
({ 'customMd/no-emoji': ['error', { style: 'invalid' }] }) satisfies CustomRules;
// @ts-expect-error -- Only the requested namespace is included.
({ 'md/no-emoji': 'warn' }) satisfies CustomRules;

// #endregion rule configurations
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region configs

plugin.configs.all satisfies Linter.Config;
plugin.configs.all.name satisfies 'md/all';
plugin.configs.all.language satisfies 'markdown/gfm';
plugin.configs.all.rules satisfies Linter.RulesRecord;

type AllConfigRuleName = keyof typeof plugin.configs.all.rules;

({}) as AllConfigRuleName satisfies `md/${RuleName}`;
'md/allow-heading' satisfies AllConfigRuleName;
'md/allow-image-url' satisfies AllConfigRuleName;
'md/allow-link-url' satisfies AllConfigRuleName;
'md/code-lang-shorthand' satisfies AllConfigRuleName;
'md/consistent-code-style' satisfies AllConfigRuleName;
'md/consistent-delete-style' satisfies AllConfigRuleName;
'md/consistent-emphasis-style' satisfies AllConfigRuleName;
'md/consistent-heading-style' satisfies AllConfigRuleName;
'md/consistent-inline-code-style' satisfies AllConfigRuleName;
'md/consistent-ordered-list-style' satisfies AllConfigRuleName;
'md/consistent-strong-style' satisfies AllConfigRuleName;
'md/consistent-thematic-break-style' satisfies AllConfigRuleName;
'md/consistent-unordered-list-style' satisfies AllConfigRuleName;
'md/no-consecutive-blank-line' satisfies AllConfigRuleName;
'md/no-control-character' satisfies AllConfigRuleName;
'md/no-curly-quote' satisfies AllConfigRuleName;
'md/no-double-punctuation' satisfies AllConfigRuleName;
'md/no-double-space' satisfies AllConfigRuleName;
'md/no-emoji' satisfies AllConfigRuleName;
'md/no-git-conflict-marker' satisfies AllConfigRuleName;
'md/no-irregular-dash' satisfies AllConfigRuleName;
'md/no-irregular-whitespace' satisfies AllConfigRuleName;
'md/no-multiple-atx-heading-space' satisfies AllConfigRuleName;
'md/no-multiple-blockquote-space' satisfies AllConfigRuleName;
'md/no-multiple-link-space' satisfies AllConfigRuleName;
'md/no-shell-dollar' satisfies AllConfigRuleName;
'md/no-tab' satisfies AllConfigRuleName;
'md/no-trailing-heading-punctuation' satisfies AllConfigRuleName;
'md/no-url-trailing-slash' satisfies AllConfigRuleName;
'md/require-blank-line-around' satisfies AllConfigRuleName;
'md/require-capitalization' satisfies AllConfigRuleName;
'md/require-eol-last' satisfies AllConfigRuleName;
'md/require-heading-id' satisfies AllConfigRuleName;
'md/require-image-title' satisfies AllConfigRuleName;
'md/require-link-title' satisfies AllConfigRuleName;

plugin.configs.base satisfies Linter.Config;
plugin.configs.base.name satisfies 'md/base';
plugin.configs.base.language satisfies 'markdown/gfm';
// @ts-expect-error -- `rules` should not exist in base config.
plugin.configs.base.rules;

plugin.configs.recommended satisfies Linter.Config;
plugin.configs.recommended.name satisfies 'md/recommended';
plugin.configs.recommended.language satisfies 'markdown/gfm';
plugin.configs.recommended.rules satisfies Linter.RulesRecord;

type RecommendedConfigRuleName = keyof typeof plugin.configs.recommended.rules;

({}) as RecommendedConfigRuleName satisfies `md/${RuleName}`;
'md/code-lang-shorthand' satisfies RecommendedConfigRuleName;
'md/no-control-character' satisfies RecommendedConfigRuleName;
'md/no-curly-quote' satisfies RecommendedConfigRuleName;
'md/no-double-space' satisfies RecommendedConfigRuleName;
'md/no-git-conflict-marker' satisfies RecommendedConfigRuleName;
'md/no-irregular-dash' satisfies RecommendedConfigRuleName;
'md/no-irregular-whitespace' satisfies RecommendedConfigRuleName;

plugin.configs.stylistic satisfies Linter.Config;
plugin.configs.stylistic.name satisfies 'md/stylistic';
plugin.configs.stylistic.language satisfies 'markdown/gfm';
plugin.configs.stylistic.rules satisfies Linter.RulesRecord;

type StylisticConfigRuleName = keyof typeof plugin.configs.stylistic.rules;

({}) as StylisticConfigRuleName satisfies `md/${RuleName}`;
'md/consistent-code-style' satisfies StylisticConfigRuleName;
'md/consistent-delete-style' satisfies StylisticConfigRuleName;
'md/consistent-emphasis-style' satisfies StylisticConfigRuleName;
'md/consistent-heading-style' satisfies StylisticConfigRuleName;
'md/consistent-inline-code-style' satisfies StylisticConfigRuleName;
'md/consistent-ordered-list-style' satisfies StylisticConfigRuleName;
'md/consistent-strong-style' satisfies StylisticConfigRuleName;
'md/consistent-thematic-break-style' satisfies StylisticConfigRuleName;
'md/consistent-unordered-list-style' satisfies StylisticConfigRuleName;
'md/no-consecutive-blank-line' satisfies StylisticConfigRuleName;
'md/no-multiple-atx-heading-space' satisfies StylisticConfigRuleName;
'md/no-multiple-blockquote-space' satisfies StylisticConfigRuleName;
'md/no-multiple-link-space' satisfies StylisticConfigRuleName;
'md/no-tab' satisfies StylisticConfigRuleName;
'md/no-trailing-heading-punctuation' satisfies StylisticConfigRuleName;
'md/require-blank-line-around' satisfies StylisticConfigRuleName;
'md/require-eol-last' satisfies StylisticConfigRuleName;

// #endregion configs
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region settings

declare const mjsSettings: MJSSettingsConfig;

mjsSettings.md?.newline satisfies 'CR' | 'LF' | 'CRLF' | undefined;
({}) satisfies MJSSettingsConfig;
({ md: {} }) satisfies MJSSettingsConfig;
({ md: { newline: 'CR' } }) satisfies MJSSettingsConfig;
({ md: { newline: 'LF' } }) satisfies MJSSettingsConfig;
({ md: { newline: 'CRLF' } }) satisfies MJSSettingsConfig;
// @ts-expect-error -- The ESM declarations must reject invalid newlines.
({ md: { newline: 'invalid' } }) satisfies MJSSettingsConfig;

declare const cjsSettings: CJSSettingsConfig;

cjsSettings.md?.newline satisfies 'CR' | 'LF' | 'CRLF' | undefined;
({}) satisfies CJSSettingsConfig;
({ md: {} }) satisfies CJSSettingsConfig;
({ md: { newline: 'CR' } }) satisfies CJSSettingsConfig;
({ md: { newline: 'LF' } }) satisfies CJSSettingsConfig;
({ md: { newline: 'CRLF' } }) satisfies CJSSettingsConfig;
// @ts-expect-error -- The CommonJS declarations must reject invalid newlines.
({ md: { newline: 'invalid' } }) satisfies CJSSettingsConfig;

// #endregion settings
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region defineConfig

const { base } = plugin.configs;

defineConfig([base, { rules: { 'md/no-emoji': ['warn', { style: 'gemoji' }] } }]);

// #endregion defineConfig
// --------------------------------------------------------------------------------
