/**
 * @fileoverview Augment the CommonJS types of `@eslint/core`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { DefaultRules, Settings } from './types.js';

// --------------------------------------------------------------------------------
// Augmentation
// --------------------------------------------------------------------------------

declare module '@eslint/core' {
  // eslint-disable-next-line typescript/no-empty-object-type -- Merge the mapped rule names.
  interface RulesConfig extends DefaultRules {}

  interface SettingsConfig {
    /**
     * Shared settings for `eslint-markdown` rules.
     */
    md?: Settings;
  }
}

// --------------------------------------------------------------------------------
// Export
// --------------------------------------------------------------------------------

// Load the CommonJS types even when ESLint uses a different copy of `@eslint/core`.
export type {} from '@eslint/core';
