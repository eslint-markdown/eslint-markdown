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
