/**
 * @fileoverview Test for `unordered-list-indent.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { assert, it } from 'vitest';
import { Linter } from 'eslint/universal';
import markdown from '@eslint/markdown';
import md from '../index.js';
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
      name: 'Default: over-indented parent is fixed before its nested item',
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
      name: 'Custom indent: under-indented parent is fixed before its nested item',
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
      name: 'startIndented: nested item is indented before its parent',
      code: `* First
  * Second`,
      output: `* First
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
      name: 'startIndented: custom startIndent indents nested item before its parent',
      code: `* First
  * Second`,
      output: `* First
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
    {
      name: 'Content: second paragraph becoming an indented code block is not fixed',
      code: `  * item

      paragraph`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: second paragraph within three spaces of the new content indent is fixed',
      code: `  * item

    paragraph`,
      output: `* item

    paragraph`,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: indented code block gaining spaces is not fixed',
      code: `  * item

        code`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: indented code block becoming a paragraph is not fixed',
      code: `* item

      code`,
      output: null,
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
      ],
    },
    {
      name: 'Content: indented code block losing spaces is not fixed',
      code: `* item

          code`,
      output: null,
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
      ],
    },
    {
      name: 'Content: fenced code block becoming an indented code block is not fixed',
      code: `   * item

        \`\`\`js
        code
        \`\`\``,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
      ],
    },
    {
      name: 'Content: fenced code block with a closing fence four spaces beyond the new content indent is not fixed',
      code: '   * item\n\n     ```js\n     code\n        ```',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
      ],
    },
    {
      name: 'Content: continuation line activating a blockquote when indentation increases is not fixed',
      code: `* item
      > quote`,
      output: null,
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
      ],
    },
    {
      name: 'Content: continuation line activating a heading when indentation increases is not fixed',
      code: `* item
      # heading`,
      output: null,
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
      ],
    },
    {
      name: 'Content: Setext heading underline four spaces beyond the new content indent is not fixed',
      code: '   * item\n\n     Heading\n        -------',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
      ],
    },
    {
      name: 'Content: multi-line HTML block inside an item is not fixed',
      code: `  * item

    <div>
    text
    </div>`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Dual-state: suppressed parent prevents fixing a nested child',
      code: `<!-- eslint-disable-next-line rule-to-test/unordered-list-indent -->
   * parent
     * child`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { expected: 2, actual: 5 },
        },
      ],
    },
    {
      name: 'Dual-state: nested child is fixed when its suppressed parent keeps it nested',
      code: `<!-- eslint-disable-next-line rule-to-test/unordered-list-indent -->
* parent
  * child`,
      output: `<!-- eslint-disable-next-line rule-to-test/unordered-list-indent -->
* parent
    * child`,
      options: [{ startIndented: true }],
      errors: [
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
      name: 'Dual-state: sibling fix is skipped when the previous item is suppressed',
      code: `<!-- eslint-disable-next-line rule-to-test/unordered-list-indent -->
* First
* Second`,
      output: null,
      options: [{ startIndented: true }],
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 2,
          data: { expected: 2, actual: 0 },
        },
      ],
    },
    {
      name: 'Dual-state: first sibling fix is kept when the second sibling is suppressed inline',
      code: `* First
* Second <!-- eslint-disable-line rule-to-test/unordered-list-indent -->`,
      output: `  * First
* Second <!-- eslint-disable-line rule-to-test/unordered-list-indent -->`,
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
      ],
    },
    {
      name: 'Dual-state: parent fix is kept when a simultaneous child fix would conflict',
      code: `  * parent
     * child`,
      output: `* parent
     * child`,
      options: [{ indent: 6 }],
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { expected: 6, actual: 5 },
        },
      ],
    },
    {
      name: 'Dual-state: parent is fixed before its nested item',
      code: `   * parent
     * child`,
      output: `* parent
     * child`,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { expected: 2, actual: 5 },
        },
      ],
    },
    {
      name: 'Preceding list: ordered list at startIndent 3 would absorb the new list',
      code: `1. ordered
* unordered`,
      output: null,
      options: [{ startIndented: true, startIndent: 3 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 2,
          data: { expected: 3, actual: 0 },
        },
      ],
    },
    {
      name: 'Preceding list: loose ordered list at startIndent 3 would absorb the new list',
      code: `1. ordered

* unordered`,
      output: null,
      options: [{ startIndented: true, startIndent: 3 }],
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 2,
          data: { expected: 3, actual: 0 },
        },
      ],
    },
    {
      name: 'Preceding list: smaller startIndent stays independent of an ordered list',
      code: `1. ordered
* unordered`,
      output: `1. ordered
  * unordered`,
      options: [{ startIndented: true, startIndent: 2 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 2,
          data: { expected: 2, actual: 0 },
        },
      ],
    },
    {
      name: 'Preceding list: ordered list inside a blockquote at startIndent 3 would absorb the new list',
      code: `> 1. ordered
> * unordered`,
      output: null,
      options: [{ startIndented: true, startIndent: 3 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 4,
          data: { expected: 3, actual: 0 },
        },
      ],
    },
    {
      name: 'Preceding list: ordered list inside a list item at indent 5 would absorb the new list',
      code: `* outer
  1. ordered
  * unordered`,
      output: null,
      options: [{ indent: 5 }],
      errors: [
        {
          messageId: 'indent',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { expected: 5, actual: 2 },
        },
      ],
    },
    {
      name: 'Preceding list: different-marker unordered list with an unfixable item is not absorbed',
      code: `- dash
  paragraph
* star`,
      output: null,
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
          endColumn: 2,
          data: { expected: 2, actual: 0 },
        },
      ],
    },
    {
      name: 'Content: fenced code block interior line becoming a closing fence when indentation increases is not fixed',
      code: '* item\n\n    ```js\n    code\n      ```\n    more\n    ```',
      output: null,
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
      ],
    },
    {
      name: 'Dual-state: suppressed child prevents fixing its parent',
      code: '* parent\n  * child <!-- eslint-disable-line rule-to-test/unordered-list-indent -->',
      output: null,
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
      ],
    },
    {
      name: 'Dual-state: suppressed second sibling prevents fixing the first sibling',
      code: '  * First\n  * Second <!-- eslint-disable-line rule-to-test/unordered-list-indent -->',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: multiline inline code value changing when indentation decreases is not fixed',
      code: '  * `a\n    b`',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: multiline inline code value changing when indentation increases is not fixed',
      code: '* `a\n    b`',
      output: null,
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
      ],
    },
    {
      name: 'Content: Setext heading containing multiline inline code is not fixed',
      code: '  * `a\n    b`\n    ---',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: multiline link title inside a paragraph is not fixed',
      code: '  * [text](/url "a\n    b")',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: multiline inline HTML inside a paragraph is not fixed',
      code: '  * <a title="a\n    b">text</a>',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: untracked same-line parent item prevents fixing its nested grandchild',
      code: `*   * child
      * grandchild`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 8,
          data: { expected: 4, actual: 6 },
        },
      ],
    },
    {
      name: 'Content: compact nested unordered list followed by a paragraph is not fixed',
      code: `  * * child

    paragraph`,
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: compact nested ordered list followed by a paragraph is not fixed',
      code: '  * 1. child\n\n     paragraph',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Unfixable: untracked compact preceding sibling prevents fixing the next item into it',
      code: `* * first
  * second`,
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
      name: 'Preceding sibling: untracked compact preceding sibling allows a smaller safe indent',
      code: `* * first
  * second`,
      output: '* * first\n   * second',
      options: [{ indent: 3 }],
      errors: [
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { expected: 3, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: multiline reference image description inside a paragraph is not fixed',
      code: '  * ![`a\n    b`][id]\n\n[id]: /image.png',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { expected: 0, actual: 2 },
        },
      ],
    },
    {
      name: 'Content: lazy continuation line activating a heading when indentation decreases is not fixed',
      code: '   * text\n    # heading',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
      ],
    },
    {
      name: 'Content: lazy continuation line inside a nested list when outer indentation decreases is not fixed',
      code: '   * outer\n     * inner\n    # heading',
      output: null,
      errors: [
        {
          messageId: 'indent',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { expected: 0, actual: 3 },
        },
        {
          messageId: 'indent',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { expected: 2, actual: 5 },
        },
      ],
    },
  ],
});

it('Dual-state: unsuppressed parent and child fixes converge over multiple passes', () => {
  const linter = new Linter();
  const result = linter.verifyAndFix(
    `   * parent
     * child`,
    {
      files: ['**/*.md'],
      plugins: { markdown, md },
      language: 'markdown/commonmark',
      rules: { 'md/unordered-list-indent': 'error' },
    },
    'test.md',
  );

  assert.strictEqual(
    result.output,
    `* parent
  * child`,
  );
});

it('Dual-state: disabled parent report prevents flattening its nested child', () => {
  const linter = new Linter();
  const code = `<!-- eslint-disable-next-line md/unordered-list-indent -->
   * parent
     * child`;
  const result = linter.verifyAndFix(
    code,
    {
      files: ['**/*.md'],
      plugins: { markdown, md },
      language: 'markdown/commonmark',
      rules: { 'md/unordered-list-indent': 'error' },
    },
    'test.md',
  );

  assert.strictEqual(result.fixed, false);
  assert.strictEqual(result.output, code);
  assert.strictEqual(result.messages.length, 1);
  assert.strictEqual(result.messages[0].line, 3);
});

it('Dual-state: startIndented parent and child fixes converge over multiple passes', () => {
  const linter = new Linter();
  const result = linter.verifyAndFix(
    `* First
  * Second`,
    {
      files: ['**/*.md'],
      plugins: { markdown, md },
      language: 'markdown/commonmark',
      rules: { 'md/unordered-list-indent': ['error', { startIndented: true }] },
    },
    'test.md',
  );

  assert.strictEqual(
    result.output,
    `  * First
    * Second`,
  );
  assert.strictEqual(result.messages.length, 0);
});
