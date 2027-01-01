/**
 * @fileoverview Test for `get-newline.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { assert, describe, it } from 'vitest';
import { NEWLINE, getNewline } from './get-newline.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

describe('get-newline', () => {
  describe('NEWLINE', () => {
    it('should map each newline name to its characters', () => {
      assert.deepStrictEqual(NEWLINE, { CR: '\r', LF: '\n', CRLF: '\r\n' });
    });
  });

  describe('getNewline', () => {
    it('should default to LF when Markdown settings are absent', () => {
      assert.strictEqual(getNewline({}), '\n');
    });

    it('should default to LF when the newline setting is omitted', () => {
      assert.strictEqual(getNewline({ md: {} }), '\n');
    });

    it('should return a carriage return for CR', () => {
      assert.strictEqual(getNewline({ md: { newline: 'CR' } }), '\r');
    });

    it('should return a line feed for LF', () => {
      assert.strictEqual(getNewline({ md: { newline: 'LF' } }), '\n');
    });

    it('should return a carriage return followed by a line feed for CRLF', () => {
      assert.strictEqual(getNewline({ md: { newline: 'CRLF' } }), '\r\n');
    });

    it('should use the rule option when Markdown settings are absent', () => {
      assert.strictEqual(getNewline({}, 'CRLF'), '\r\n');
    });

    it('should prefer an explicit LF option over the shared CRLF setting', () => {
      assert.strictEqual(getNewline({ md: { newline: 'CRLF' } }, 'LF'), '\n');
    });

    it('should fall back to LF for an unknown newline name', () => {
      // @ts-expect-error -- JavaScript configurations can supply unsupported names.
      assert.strictEqual(getNewline({ md: { newline: 'invalid' } }), '\n');
    });

    it('should ignore inherited properties of the newline map', () => {
      // @ts-expect-error -- An inherited property is not a newline name.
      assert.strictEqual(getNewline({ md: { newline: 'toString' } }), '\n');
    });

    it('should ignore an array that would coerce to a valid newline name', () => {
      // @ts-expect-error -- JavaScript configurations can supply non-string values.
      assert.strictEqual(getNewline({ md: { newline: ['CRLF'] } }), '\n');
    });
  });
});
