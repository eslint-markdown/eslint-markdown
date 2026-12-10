/**
 * @fileoverview Test for `no-blockquote-blank-line.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './no-blockquote-blank-line.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('no-blockquote-blank-line', rule, {
  valid: [
    // Basic
    {
      name: 'Empty document',
      code: '',
    },
    {
      name: 'Whitespace-only document',
      code: '  \n  ',
    },
    {
      name: 'Document without blockquotes',
      code: 'First paragraph.\n\nSecond paragraph.',
    },
    {
      name: 'Single-line blockquote',
      code: '> Single blockquote.',
    },
    {
      name: 'Multiline blockquote without blank lines',
      code: '> First line.\n> Second line.',
    },
    {
      name: 'Single blockquote with lazy continuation line',
      code: '> First line.\nlazy continuation.',
    },
    {
      name: 'Single blockquote with paragraphs separated by a blockquote marker',
      code: '> First paragraph.\n>\n> Second paragraph.',
    },
    {
      name: 'Single blockquote with paragraphs separated by a blockquote marker with trailing spaces',
      code: '> First paragraph.\n>   \n> Second paragraph.',
    },
    {
      name: 'Single blockquote with multiple blockquote-marked blank lines',
      code: '> First paragraph.\n>\n>\n> Second paragraph.',
    },
    {
      name: 'Single blockquote surrounded by blank lines',
      code: '\n> Quoted text.\n',
    },
    {
      name: 'Single empty blockquote',
      code: '>',
    },

    // Separated by other block elements
    {
      name: 'Blockquotes separated by an HTML comment',
      code: '> First blockquote.\n\n<!-- Separate blockquotes -->\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an HTML comment without surrounding blank lines',
      code: '> First blockquote.\n<!-- Separate blockquotes -->\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a multiline HTML comment',
      code: '> First blockquote.\n\n<!--\nSeparate blockquotes\n-->\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an HTML block',
      code: '> First blockquote.\n\n<div>Separator</div>\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a paragraph',
      code: '> First blockquote.\n\nSeparating paragraph.\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an ATX heading',
      code: '> First blockquote.\n\n## Heading\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a Setext heading',
      code: '> First blockquote.\n\nHeading\n-------\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a thematic break',
      code: '> First blockquote.\n\n---\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an unordered list',
      code: '> First blockquote.\n\n- List item\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an ordered list',
      code: '> First blockquote.\n\n1. List item\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a fenced code block',
      code: '> First blockquote.\n\n```js\nconst a = 1;\n```\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by an indented code block',
      code: '> First blockquote.\n\n    const a = 1;\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a link reference definition',
      code: '> First blockquote.\n\n[example]: https://example.com\n\n> Second blockquote.',
    },
    {
      name: 'Blockquotes separated by a GFM table',
      code: '> First blockquote.\n\n| A |\n| - |\n| 1 |\n\n> Second blockquote.',
      language: 'markdown/gfm',
    },
    {
      name: 'Blockquotes separated by a GFM footnote definition',
      code: '> First blockquote.\n\n[^1]: Footnote text.\n\n> Second blockquote.',
      language: 'markdown/gfm',
    },
    {
      name: 'Blockquotes separated by a math block',
      code: '> First blockquote.\n\n$$\nx = 1\n$$\n\n> Second blockquote.',
      languageOptions: {
        math: true,
      },
    },

    // Nested blockquotes
    {
      name: 'Single nested blockquote with inner blockquote marker on blank line',
      code: '> > First nested.\n> >\n> > Second nested.',
    },
    {
      name: 'Nested blockquotes separated by an HTML comment inside the outer blockquote',
      code: '> > First nested.\n> <!-- Separate -->\n> > Second nested.',
    },
    {
      name: 'Nested blockquotes separated by a paragraph inside the outer blockquote',
      code: '> > # Heading\n> Outer paragraph.\n> > Second nested.',
    },
    {
      name: 'Three-level nested single blockquote with full marker prefix on blank line',
      code: '> > > First.\n> > >\n> > > Second.',
    },

    // Lists
    {
      name: 'Blockquote inside a list item followed by a top-level blockquote',
      code: '- Item\n\n  > Inside list.\n\n> Outside list.',
    },
    {
      name: 'Blockquotes in separate unordered list items',
      code: '- > First item quote.\n\n- > Second item quote.',
    },
    {
      name: 'Blockquotes in separate ordered list items',
      code: '1. > First item quote.\n\n2. > Second item quote.',
    },
    {
      name: 'Single blockquote with blockquote-marked blank line inside a list item',
      code: '- Item\n\n  > First paragraph.\n  >\n  > Second paragraph.',
    },
    {
      name: 'Blockquotes inside a list item separated by a paragraph',
      code: '- Item\n\n  > First quote.\n\n  Separating text.\n\n  > Second quote.',
    },
    {
      name: 'Blockquotes inside a list item separated by an HTML comment',
      code: '- Item\n\n  > First quote.\n\n  <!-- Separate -->\n\n  > Second quote.',
    },

    // GFM Footnote definitions
    {
      name: 'Blockquote inside a footnote definition followed by a top-level blockquote',
      code: '[^1]:\n    > Inside footnote.\n\n> Outside footnote.',
      language: 'markdown/gfm',
    },
    {
      name: 'Blockquotes in separate footnote definitions',
      code: '[^1]:\n    > First footnote quote.\n\n[^2]:\n    > Second footnote quote.',
      language: 'markdown/gfm',
    },
    {
      name: 'Single blockquote with blockquote-marked blank line inside a footnote definition',
      code: '[^1]:\n    > First paragraph.\n    >\n    > Second paragraph.',
      language: 'markdown/gfm',
    },

    // Non-blockquote contexts
    {
      name: 'Consecutive blockquote syntax inside a fenced code block',
      code: '```md\n> First.\n\n> Second.\n```',
    },
    {
      name: 'Consecutive blockquote syntax inside an indented code block',
      code: '    > First.\n\n    > Second.',
    },
    {
      name: 'Consecutive blockquote syntax inside a math block',
      code: '$$\n> First.\n\n> Second.\n$$',
      languageOptions: {
        math: true,
      },
    },
    {
      name: 'YAML front matter followed by a single blockquote',
      code: '---\ntitle: Test\n---\n\n> Quoted text.',
      languageOptions: {
        frontmatter: 'yaml',
      },
    },
  ],

  invalid: [
    // Basic
    {
      name: 'Two consecutive blockquotes separated by a single blank line',
      code: '> First paragraph.\n\n> Second paragraph.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Two consecutive blockquotes separated by two blank lines',
      code: '> First.\n\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Two consecutive blockquotes separated by three blank lines',
      code: '> First.\n\n\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Two consecutive blockquotes separated by a blank line containing spaces',
      code: '> First.\n   \n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Two consecutive blockquotes separated by a blank line containing a tab',
      code: '> First.\n\t\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Two consecutive blockquotes separated by a blank line containing mixed spaces and tabs',
      code: '> First.\n \t \n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Three consecutive blockquotes separated by blank lines',
      code: '> First.\n\n> Second.\n\n> Third.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes with CRLF line endings',
      code: '> First.\r\n\r\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes separated by multiple CRLF blank lines',
      code: '> First.\r\n\r\n\r\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes with CR line endings',
      code: '> First.\r\r> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes with leading indentation up to three spaces',
      code: '   > First.\n\n   > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive empty blockquotes separated by a blank line',
      code: '>\n\n>',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes when the first ends with an empty blockquote marker line',
      code: '> First.\n>\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes when the second starts with an empty blockquote marker line',
      code: '> First.\n\n>\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes when the first ends with a lazy continuation line',
      code: '> First.\nlazy line.\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes after YAML front matter',
      code: '---\ntitle: Test\n---\n\n> First.\n\n> Second.',
      languageOptions: {
        frontmatter: 'yaml',
      },
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 6,
          column: 1,
          endLine: 7,
          endColumn: 1,
        },
      ],
    },

    // Blockquote content variety
    {
      name: 'Blockquote containing a list followed by a blank line and another blockquote',
      code: '> - Item\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Blockquote containing a fenced code block followed by a blank line and another blockquote',
      code: '> ```js\n> const a = 1;\n> ```\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Blockquote containing an indented code block followed by a blank line and another blockquote',
      code: '>     const a = 1;\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Blockquote containing a heading followed by a blank line and another blockquote',
      code: '> # Heading\n\n> Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Blockquote containing a GFM table followed by a blank line and another blockquote',
      code: '> | A |\n> | - |\n> | 1 |\n\n> Second.',
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive GFM alert blockquotes separated by a blank line',
      code: '> [!NOTE]\n> First alert.\n\n> [!TIP]\n> Second alert.',
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },

    // Nested blockquotes
    {
      name: 'Nested blockquotes separated by an outer blockquote blank line',
      code: '> > First nested.\n>\n> > Second nested.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Nested blockquotes separated by multiple outer blockquote blank lines',
      code: '> > First nested.\n>\n>\n> > Second nested.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Nested blockquotes separated by an outer blockquote blank line with trailing spaces',
      code: '> > First nested.\n>   \n> > Second nested.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Nested blockquotes separated by a top-level blank line',
      code: '> > First nested.\n\n> > Second nested.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Three-level nested blockquotes separated at depth two',
      code: '> > > First.\n> >\n> > > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Both nested and top-level consecutive blockquotes in the same document',
      code: '> > Nested 1.\n>\n> > Nested 2.\n\n> Outer 2.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },

    // Lists
    {
      name: 'Consecutive blockquotes inside an unordered list item',
      code: '- Item\n\n  > First.\n\n  > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes inside an unordered list item separated by two blank lines',
      code: '- Item\n\n  > First.\n\n\n  > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 5,
          column: 1,
          endLine: 6,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes inside an unordered list item separated by a space-only blank line',
      code: '- Item\n\n  > First.\n  \n  > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes inside an ordered list item',
      code: '1. Item\n\n   > First.\n\n   > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes starting on the list marker line',
      code: '- > First.\n\n  > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blockquotes inside a list item inside a blockquote',
      code: '> - > First.\n>\n>   > Second.',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },

    // GFM Footnote definitions
    {
      name: 'Consecutive blockquotes inside a GFM footnote definition',
      code: '[^1]:\n    > First.\n\n    > Second.',
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },

    // markdownlint MD028 reference fixture
    {
      name: 'markdownlint MD028 reference cases combined in one document',
      code: [
        '# blockquote_blank_lines',
        '',
        'Some text',
        '',
        '> a quote',
        '> same quote',
        '',
        '> blank line above me',
        '',
        '',
        '> two blank lines above me',
        ' ',
        '> space above me',
        '',
        '* List with embedded blockquote',
        '',
        '  > Test',
        '  > Test',
        '',
        '  > Test',
        '',
        '* Item 2',
        '',
        '  > Test. The blank line below should _not_ trigger MD028 as one blockquote is',
        '  > inside the list, and the other is outside it.',
        '',
        '> Test',
      ].join('\n'),
      errors: [
        {
          messageId: 'noBlockquoteBlankLine',
          line: 7,
          column: 1,
          endLine: 8,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 9,
          column: 1,
          endLine: 10,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 10,
          column: 1,
          endLine: 11,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 12,
          column: 1,
          endLine: 13,
          endColumn: 1,
        },
        {
          messageId: 'noBlockquoteBlankLine',
          line: 19,
          column: 1,
          endLine: 20,
          endColumn: 1,
        },
      ],
    },
  ],
});
