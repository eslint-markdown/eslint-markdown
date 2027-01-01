/**
 * @fileoverview Resolve the newline to insert in fixes and suggestions.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { SettingsConfig } from '@eslint/core';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

export type Newline = keyof typeof NEWLINE;

// --------------------------------------------------------------------------------
// Export
// --------------------------------------------------------------------------------

export const NEWLINE = {
  CR: '\r',
  LF: '\n',
  CRLF: '\r\n',
} as const;

/**
 * Get the newline to insert, defaulting to LF.
 * @param settings Shared ESLint settings.
 * @param override The rule's explicit newline option.
 * @returns The newline characters.
 */
export function getNewline(
  settings: SettingsConfig,
  override?: Newline,
): (typeof NEWLINE)[Newline] {
  const newline = override ?? settings.md?.newline;

  return typeof newline === 'string' && Object.hasOwn(NEWLINE, newline)
    ? NEWLINE[newline]
    : NEWLINE.LF;
}
