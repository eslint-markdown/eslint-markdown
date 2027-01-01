/**
 * @fileoverview Augment the CommonJS types of `@eslint/core`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Settings } from './types.js';

// --------------------------------------------------------------------------------
// Augmentation
// --------------------------------------------------------------------------------

declare module '@eslint/core' {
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
