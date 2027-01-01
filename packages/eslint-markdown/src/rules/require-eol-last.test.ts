/**
 * @fileoverview Test for `require-eol-last.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './require-eol-last.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('require-eol-last', rule, {
  valid: [
    // `'always'` mode
    {
      name: 'Empty: Empty files do not require a newline',
      code: '',
    },
    {
      name: 'LF: A single LF is a valid file',
      code: '\n',
    },
    {
      name: 'LF: A final LF is accepted by default',
      code: 'Text\n',
    },
    {
      name: 'LF: Multiple final LFs are accepted',
      code: 'Text\n\n',
    },
    {
      name: 'LF: Spaces before a final LF are accepted',
      code: 'Text\n   \n',
    },
    {
      name: 'LF: A whitespace-only file ending in LF is valid in always mode',
      code: '\n   \n',
    },
    {
      name: 'LF: An empty options object accepts a final newline',
      code: 'Text\n',
      options: ['always', {}],
    },
    {
      name: 'LF: The shared CRLF setting accepts an existing LF',
      code: 'Text\n',
      settings: { md: { newline: 'CRLF' } },
    },
    {
      name: 'CRLF: A single CRLF is a valid file',
      code: '\r\n',
    },
    {
      name: 'CRLF: A final CRLF is accepted with the default LF option',
      code: 'Text\r\n',
    },
    {
      name: 'CRLF: Multiple final CRLFs are accepted',
      code: 'Text\r\n\r\n',
    },
    {
      name: 'CRLF: Spaces before a final CRLF are accepted',
      code: 'Text\r\n   \r\n',
    },
    {
      name: 'CR: A single CR is a valid file',
      code: '\r',
    },
    {
      name: 'CR: A final CR is accepted with the default LF option',
      code: 'Text\r',
    },
    {
      name: 'CR: Multiple final CRs are accepted',
      code: 'Text\r\r',
    },

    // `'always'` mode - `newline` option
    {
      name: 'LF: The CR option accepts an existing LF',
      code: 'Text\n',
      options: ['always', { newline: 'CR' }],
    },
    {
      name: 'CR: The CRLF option accepts an existing CR',
      code: 'Text\r',
      options: ['always', { newline: 'CRLF' }],
    },
    {
      name: 'CR: The CR option leaves empty files unchanged',
      code: '',
      options: ['always', { newline: 'CR' }],
    },
    {
      name: 'CRLF: The CRLF option leaves empty files unchanged',
      code: '',
      options: ['always', { newline: 'CRLF' }],
    },

    // `'never'` mode
    {
      name: 'Empty: Empty files are valid in never mode',
      code: '',
      options: ['never'],
    },
    {
      name: 'No newline: A file containing only spaces and tabs is valid in never mode',
      code: ' \t ',
      options: ['never'],
    },
    {
      name: 'No newline: Text without a final newline is valid in never mode',
      code: 'Text',
      options: ['never'],
    },
    {
      name: 'LF: Internal LFs are valid in never mode',
      code: 'foo\nbar',
      options: ['never'],
    },
    {
      name: 'LF: A newline followed by one character is valid in never mode',
      code: 'foo\nx',
      options: ['never'],
    },
    {
      name: 'LF: Trailing spaces after a newline are valid in never mode',
      code: 'Text\n   ',
      options: ['never'],
    },
    {
      name: 'CR: Internal CRs are valid in never mode',
      code: 'foo\rbar',
      options: ['never'],
    },
    {
      name: 'CRLF: Internal CRLFs are valid in never mode',
      code: 'foo\r\nbar',
      options: ['never'],
    },
  ],

  invalid: [
    // `'always'` mode
    {
      name: 'LF: A missing final newline is fixed with LF by default',
      code: 'Text',
      output: 'Text\n',
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'LF: A newline is inserted after trailing spaces on the last line',
      code: 'Text\n   ',
      output: 'Text\n   \n',
      errors: [
        {
          messageId: 'missing',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'LF: A file containing only whitespace still requires a newline',
      code: ' \t ',
      output: ' \t \n',
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'LF: Explicit always mode uses the default LF',
      code: 'Text',
      output: 'Text\n',
      options: ['always'],
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'LF: An empty options object uses the default LF',
      code: 'Text',
      output: 'Text\n',
      options: ['always', {}],
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'LF: The LF option overrides the shared CRLF setting',
      code: 'Text',
      output: 'Text\n',
      options: ['always', { newline: 'LF' }],
      settings: { md: { newline: 'CRLF' } },
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'LF: The LF option preserves internal CRLF line endings',
      code: 'foo\r\nbar',
      output: 'foo\r\nbar\n',
      options: ['always', { newline: 'LF' }],
      errors: [
        {
          messageId: 'missing',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'LF: A Unicode line separator is not a Markdown newline',
      code: 'Text\u2028',
      output: 'Text\u2028\n',
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 5,
          endLine: 1,
          endColumn: 6,
        },
      ],
    },
    {
      name: 'LF: A Unicode paragraph separator is not a Markdown newline',
      code: 'Text\u2029',
      output: 'Text\u2029\n',
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 5,
          endLine: 1,
          endColumn: 6,
        },
      ],
    },
    {
      name: 'LF: A missing newline after a fenced code block is reported',
      code: '```txt\nText\n```',
      output: '```txt\nText\n```\n',
      errors: [
        {
          messageId: 'missing',
          line: 3,
          column: 3,
          endLine: 3,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'LF: A missing newline after YAML frontmatter is reported',
      code: '---\ntitle: Text\n---',
      output: '---\ntitle: Text\n---\n',
      languageOptions: { frontmatter: 'yaml' },
      errors: [
        {
          messageId: 'missing',
          line: 3,
          column: 3,
          endLine: 3,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'LF: A missing newline is inserted while preserving the byte order mark',
      code: '\uFEFFText',
      output: '\uFEFFText\n',
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'CR: A missing options object is fixed with the shared CR setting',
      code: 'Text',
      output: 'Text\r',
      options: ['always'],
      settings: { md: { newline: 'CR' } },
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'CR: An empty options object inherits the shared CR setting',
      code: 'Text',
      output: 'Text\r',
      options: ['always', {}],
      settings: { md: { newline: 'CR' } },
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'CR: The CR option inserts a CR without changing internal LFs',
      code: 'foo\nbar',
      output: 'foo\nbar\r',
      options: ['always', { newline: 'CR' }],
      errors: [
        {
          messageId: 'missing',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'CRLF: A missing final newline is fixed with the shared CRLF setting',
      code: 'Text',
      output: 'Text\r\n',
      settings: { md: { newline: 'CRLF' } },
      errors: [
        {
          messageId: 'missing',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
        },
      ],
    },
    {
      name: 'CRLF: The CRLF option inserts a CRLF without changing internal CRs',
      code: 'foo\rbar',
      output: 'foo\rbar\r\n',
      options: ['always', { newline: 'CRLF' }],
      errors: [
        {
          messageId: 'missing',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
        },
      ],
    },
    {
      name: 'CRLF: The CRLF option preserves trailing spaces after an existing CRLF',
      code: 'Text\r\n   ',
      output: 'Text\r\n   \r\n',
      options: ['always', { newline: 'CRLF' }],
      errors: [
        {
          messageId: 'missing',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
        },
      ],
    },

    // `'never'` mode
    {
      name: 'LF: A final LF is removed in never mode',
      code: 'Text\n',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 2,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'LF: Never mode preserves internal LFs',
      code: 'foo\nbar\n',
      output: 'foo\nbar',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 2,
          column: 4,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'LF: The diagnostic spans all final LFs and the fix removes them together',
      code: 'Text\n\n',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'LF: Never mode preserves spaces before the final newline',
      code: 'Text\n   \n',
      output: 'Text\n   ',
      options: ['never', { newline: 'CR' }],
      errors: [
        {
          messageId: 'unexpected',
          line: 2,
          column: 4,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'LF: Never mode removes the final LF from a whitespace-only file',
      code: '\n   \n',
      output: '\n   ',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 2,
          column: 4,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'CR: A final CR is removed in never mode',
      code: 'Text\r',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 2,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'CR: Multiple final CRs are removed together',
      code: 'Text\r\r',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'CRLF: A final CRLF is removed in never mode',
      code: 'Text\r\n',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 2,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'CRLF: The diagnostic spans all final CRLFs and the fix removes them together',
      code: 'Text\r\n\r\n',
      output: 'Text',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'CRLF: Never mode preserves internal CRLFs',
      code: 'foo\r\nbar\r\n',
      output: 'foo\r\nbar',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 2,
          column: 4,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Mixed: Never mode removes mixed final newlines regardless of the newline option',
      code: 'Text\n\r\r\n',
      output: 'Text',
      options: ['never', { newline: 'CRLF' }],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 5,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Mixed: Never mode turns a newline-only file into an empty file',
      code: '\r\n\n\r',
      output: '',
      options: ['never'],
      errors: [
        {
          messageId: 'unexpected',
          line: 1,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
  ],
});
