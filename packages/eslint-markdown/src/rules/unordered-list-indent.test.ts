/**
 * @fileoverview Test for `unordered-list-indent.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './unordered-list-indent.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('unordered-list-indent', rule, {
  valid: [
    {
      name: 'Empty',
      code: '',
    },
    {
      name: 'Paragraph only',
      code: 'Plain text.',
    },
    {
      name: 'Top-level list with asterisk markers',
      code: `* First
* Second`,
    },
    {
      name: 'Top-level list with dash markers',
      code: `- First
- Second`,
    },
    {
      name: 'Top-level list with plus markers',
      code: `+ First
+ Second`,
    },
    {
      name: 'Single nested list',
      code: `* First
  * Second`,
    },
    {
      name: 'Two nested levels',
      code: `* First
  * Second
    * Third`,
    },
    {
      name: 'Mixed markers at each level',
      code: `* First
  - Second
    + Third`,
    },
    {
      name: 'Loose nested list after a blank line',
      code: `* First

  * Second`,
    },
    {
      name: 'Multiple siblings at the same depth',
      code: `* First
  * Second
  * Third`,
    },
    {
      name: 'Continuation paragraph inside a nested item',
      code: `* First
  * Second
    continued`,
    },
    {
      name: 'Fenced code block inside a nested item',
      code: `* First
  * Second

    \`\`\`js
    code
    \`\`\``,
    },
    {
      name: 'Top-level list inside a blockquote',
      code: '> * First',
    },
    {
      name: 'Nested list inside a blockquote',
      code: `> * First
>   * Second`,
    },
    {
      name: 'Nested blockquotes',
      code: `> > * First
> >   * Second`,
    },
    {
      name: 'Blockquote indented by spaces',
      code: '   > * First\n   >   * Second',
    },
    {
      name: 'Blockquote marker without a space',
      code: `>* First
>   * Second`,
    },
    {
      name: 'Sibling items inside a blockquote',
      code: `> * First
> * Second`,
    },
    {
      name: 'Tab after a blockquote marker is measured as two visual indentation columns',
      code: '> * First\n>\t* Second',
    },
    {
      name: 'Ordered parent list skips unordered child',
      code: `1. First
   * Second`,
    },
    {
      name: 'Ordered parent list skips deeply indented unordered child',
      code: `1. First
     * Second`,
    },
    {
      name: 'Unordered list inside an ordered ancestor is skipped',
      code: `* First
  1. Second
     * Third`,
    },
    {
      name: 'Unordered list with an ordered ancestor and unordered parent is skipped',
      code: `* First
  1. Second
     * Third
        * Fourth`,
    },
    {
      name: 'Unordered list after an ordered sublist returns to the parent indentation',
      code: `* First
  1. Second
  * Third`,
    },
    {
      name: 'Unordered list inside a blockquote inside a list item is top-level',
      code: `* First
  > * Second`,
    },
    {
      name: 'Unordered list inside an indented blockquote inside a list item is top-level',
      code: `* First
    > * Second`,
    },
    {
      name: 'Unordered list inside nested blockquotes inside a list item is top-level',
      code: `* First
    > > * Second`,
    },
    {
      name: 'Ordered list inside a blockquote is ignored',
      code: '1. First\n   > * Second',
    },
    {
      name: 'Custom indent of 4 spaces',
      code: `* First
    * Second
        * Third`,
      options: [{ indent: 4 }],
    },
    {
      name: 'Custom indent of 4 spaces with dash markers',
      code: `- First
    - Second`,
      options: [{ indent: 4 }],
    },
    {
      name: 'Custom indent of 5 spaces at the upper nesting boundary',
      code: `* First
     * Second`,
      options: [{ indent: 5 }],
    },
    {
      name: 'startIndented indents top-level and nested lists',
      code: `  * First
    * Second`,
      options: [{ startIndented: true }],
    },
    {
      name: 'startIndented with a custom startIndent',
      code: `   * First
     * Second`,
      options: [{ startIndented: true, startIndent: 3 }],
    },
    {
      name: 'startIndent is ignored when startIndented is false',
      code: `* First
  * Second`,
      options: [{ startIndent: 4 }],
    },
    {
      name: 'Footnote definition list',
      code: `[^1]: * First
      * Second`,
      language: 'markdown/gfm',
    },
    {
      name: 'Footnote definition list on continuation lines',
      code: `[^1]:
    * First
    * Second`,
      language: 'markdown/gfm',
    },
    {
      name: 'Footnote definition list with tab indentation',
      code: `[^1]:
\t* First
\t* Second`,
      language: 'markdown/gfm',
    },
    {
      name: 'Footnote definition list inside a list item',
      code: `* First

  [^1]:
      * Second`,
      language: 'markdown/gfm',
    },
  ],

  invalid: [
    {
      name: 'Default: over-indented nested item is fixed',
      code: `* First
   * Second`,
      output: `* First
  * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: over-indented third level is fixed',
      code: `* First
  * Second
      * Third`,
      output: `* First
  * Second
    * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 8,
          data: { expected: 4, actual: 6 },
        },
      ],
    },
    {
      name: 'Default: sibling items with extra indentation are all fixed',
      code: `* First
   * Second
   * Third`,
      output: `* First
  * Second
  * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: over-indented item followed by a valid sibling is fixed',
      code: `* First
   * Second
  * Third`,
      output: `* First
  * Second
  * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: over-indented sibling after a valid sibling is fixed',
      code: `* First
  * Second
   * Third`,
      output: `* First
  * Second
  * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: over-indented item at two levels is fixed',
      code: `* First
   * Second
       * Third`,
      output: `* First
  * Second
    * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 9,
          data: { expected: 4, actual: 7 },
        },
      ],
    },
    {
      name: 'Default: dash marker over-indentation is fixed',
      code: '- First\n   - Second',
      output: '- First\n  - Second',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: plus marker over-indentation is fixed',
      code: '+ First\n   + Second',
      output: '+ First\n  + Second',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: continuation paragraph stays inside the nested item after the fix',
      code: '* First\n   * Second\n     continued',
      output: '* First\n  * Second\n     continued',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: fenced code block stays inside the nested item after the fix',
      code: '* First\n   * Second\n\n     ```js\n     code\n     ```',
      output: '* First\n  * Second\n\n     ```js\n     code\n     ```',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: over-indented item after an ordered sublist is fixed',
      code: `* First
  1. Second
   * Third`,
      output: `* First
  1. Second
  * Third`,
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Default: tab indentation is reported with its visual width and replaced with spaces',
      code: `* First
\t* Second`,
      output: `* First
  * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 3,
          data: { expected: 2, actual: 4 },
        },
      ],
    },
    {
      name: 'Custom indent of 4 spaces: tab indentation is reported even when its visual width matches',
      code: `* First
\t* Second`,
      output: `* First
    * Second`,
      options: [{ indent: 4 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 3,
          data: { expected: 4, actual: 4 },
        },
      ],
    },
    {
      name: 'Blockquote: tab indentation after a space is reported and replaced with spaces',
      code: '> * First\n> \t* Second',
      output: '> * First\n>   * Second',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 2 },
        },
      ],
    },
    {
      name: 'Blockquote: extra spaces after a tab following a blockquote marker are reported without a fix',
      code: '> * First\n>\t  * Second',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 6,
          data: { expected: 2, actual: 4 },
        },
      ],
    },
    {
      name: 'Blockquote: over-indented top-level item is fixed',
      code: '>   * First',
      output: '> * First',
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 6,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'CRLF: line endings are preserved by the fix',
      code: '* First\r\n   * Second\r\n',
      output: '* First\r\n  * Second\r\n',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Blockquote: over-indented nested item preserves the blockquote prefix',
      code: `> * First
>    * Second`,
      output: `> * First
>   * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 7,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Blockquote: nested blockquotes preserve both prefixes',
      code: `> > * First
> >    * Second`,
      output: `> > * First
> >   * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 9,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Blockquote: indented blockquote marker preserves leading spaces',
      code: `  > * First
  >    * Second`,
      output: `  > * First
  >   * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 9,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Blockquote: list inside a blockquote inside a list item is top-level',
      code: `* First
  >   * Second`,
      output: `* First
  > * Second`,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 8,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Custom indent: under-indented nested item is fixed to 4 spaces',
      code: `* First
  * Second`,
      output: `* First
    * Second`,
      options: [{ indent: 4 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 4, actual: 2 },
        },
      ],
    },
    {
      name: 'Custom indent: under-indented nested items at two levels are fixed to 4 spaces',
      code: `* First
  * Second
      * Third`,
      output: `* First
    * Second
        * Third`,
      options: [{ indent: 4 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 4, actual: 2 },
        },
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 8,
          data: { expected: 8, actual: 6 },
        },
      ],
    },
    {
      name: 'startIndented: top-level and nested items are indented',
      code: `* First
  * Second`,
      output: `  * First
    * Second`,
      options: [{ startIndented: true }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 2,
          data: { expected: 2, actual: 0 },
        },
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 4, actual: 2 },
        },
      ],
    },
    {
      name: 'startIndented: over-indented top-level item is fixed',
      code: '   * First',
      output: '  * First',
      options: [{ startIndented: true }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'startIndented: custom startIndent indents top-level and nested items',
      code: `* First
  * Second`,
      output: `   * First
     * Second`,
      options: [{ startIndented: true, startIndent: 3 }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 2,
          data: { expected: 3, actual: 0 },
        },
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 5, actual: 2 },
        },
      ],
    },
    {
      name: 'startIndented: top-level item inside a blockquote is indented',
      code: '> * First',
      output: '>   * First',
      options: [{ startIndented: true }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 4,
          data: { expected: 2, actual: 0 },
        },
      ],
    },
    {
      name: 'startIndented: nested item is fixed while a paragraph prevents fixing its parent',
      code: `* First
  paragraph
  * Second`,
      output: `* First
  paragraph
    * Second`,
      options: [{ startIndented: true }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 2,
          data: { expected: 2, actual: 0 },
        },
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { expected: 4, actual: 2 },
        },
      ],
    },
    {
      name: 'Footnote: over-indented nested item is fixed',
      code: `[^1]: * First
       * Second`,
      output: `[^1]: * First
      * Second`,
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 9,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Footnote: over-indented item inside a list item is fixed',
      code: `* First

  [^1]:
        * Second`,
      output: `* First

  [^1]:
      * Second`,
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'indent',
          line: 4,
          column: 7,
          endLine: 4,
          endColumn: 10,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: indent of 1 cannot keep the nested item inside its parent',
      code: `* First
  * Second`,
      output: null,
      options: [{ indent: 1 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 1, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: indent of 1 cannot fix a tab-indented nested item',
      code: `* First
\t* Second`,
      output: null,
      options: [{ indent: 1 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 3,
          data: { expected: 1, actual: 4 },
        },
      ],
    },
    {
      name: 'Unfixable: indent of 6 would place the nested item four spaces beyond its parent content',
      code: `* First
  * Second`,
      output: null,
      options: [{ indent: 6 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 6, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: parent marker with extra padding requires more indentation than expected',
      code: `*  First
   * Second`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 5,
          data: { expected: 2, actual: 3 },
        },
      ],
    },
    {
      name: 'Unfixable: decreasing indentation would absorb a following paragraph',
      code: `* First
    * Second

    paragraph`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 6,
          data: { expected: 2, actual: 4 },
        },
      ],
    },
    {
      name: 'Unfixable: increasing indentation would push a continuation line out of the item',
      code: `* First
  * Second
    continuation`,
      output: null,
      options: [{ indent: 4 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 4, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: top-level startIndent of 4 would turn the list into a code block',
      code: '* First',
      output: null,
      options: [{ startIndented: true, startIndent: 4 }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 2,
          data: { expected: 4, actual: 0 },
        },
      ],
    },
  ],
});
