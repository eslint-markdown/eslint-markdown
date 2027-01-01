/**
 * @fileoverview Test for `consistent-code-style.ts`.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { expect, it, vi } from 'vitest';
import { Linter } from 'eslint/universal';
import markdown from '@eslint/markdown';
import ruleTester from '../tests/rule-tester.js';
import rule from './consistent-code-style.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('consistent-code-style', rule, {
  valid: [
    {
      name: 'Empty',
      code: '',
    },
    {
      name: 'Empty string',
      code: '  ',
    },

    // option: `style`
    {
      name: '`consistent` style - `indent`',
      code: `
    code block 1

---

    code block 2`,
    },
    {
      name: '`consistent` style - `fence-backtick`',
      code: `
\`\`\`
code block 1
\`\`\`

\`\`\`
code block 2
\`\`\``,
    },
    {
      name: '`consistent` style - `fence-tilde`',
      code: `
~~~
code block 1
~~~

~~~
code block 2
~~~`,
    },
    {
      name: '`indent` style',
      code: `
    code block 1`,
      options: [{ style: 'indent' }],
    },
    {
      name: '`fence-backtick` style',
      code: `
\`\`\`
code block 1
\`\`\``,
      options: [{ style: 'fence-backtick' }],
    },
    {
      name: '`fence-tilde` style',
      code: `
~~~
code block 1
~~~`,
      options: [{ style: 'fence-tilde' }],
    },

    // option: `blankLineAbove`
    {
      name: '`blankLineAbove` option - `markdownlint` `MD031` does not check indented code blocks, so no error is reported',
      code: `# Heading
    code block 1`,
      options: [{ blankLineAbove: 1 }],
    },

    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineAbove: 1 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `
\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 1 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `

\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 1 }],
    },

    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineAbove: 2 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `
\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineAbove: 2 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `

\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 2 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `


\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 2 }],
    },

    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `Paragraph

\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 1 }],
    },
    {
      name: '`blankLineAbove` option - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 2 }],
    },

    {
      name: '`blankLineAbove` option - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\``,
      options: [{ blankLineAbove: 1 }],
    },
    {
      name: '`blankLineAbove` option - with nested blockquote',
      code: `> >
> > \`\`\`
> > code block 1
> > \`\`\``,
      options: [{ blankLineAbove: 1 }],
    },

    // option: `blankLineBelow`
    {
      name: '`blankLineBelow` option - `markdownlint` `MD031` does not check indented code blocks, so no error is reported',
      code: `    code block 1
# Heading`,
      options: [{ blankLineBelow: 1 }],
    },

    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // End of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineBelow: 1 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`
`,
      options: [{ blankLineBelow: 1 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

`,
      options: [{ blankLineBelow: 1 }],
    },

    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // End of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineBelow: 2 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`
`, // End of file is skipped for blank line check, so no error is reported.
      options: [{ blankLineBelow: 2 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

`,
      options: [{ blankLineBelow: 2 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`


`,
      options: [{ blankLineBelow: 2 }],
    },

    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [{ blankLineBelow: 1 }],
    },
    {
      name: '`blankLineBelow` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`


Paragraph`,
      options: [{ blankLineBelow: 2 }],
    },

    {
      name: '`blankLineBelow` option - with blockquote',
      code: `> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [{ blankLineBelow: 1 }],
    },
    {
      name: '`blankLineBelow` option - with nested blockquote',
      code: `> > \`\`\`
> > code block 1
> > \`\`\`
> >`,
      options: [{ blankLineBelow: 1 }],
    },

    // option: mixed
    {
      name: '`blankLineAbove` and `blankLineBelow` options - `markdownlint` example',
      code: `Paragraph

\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\`


Paragraph`,
      options: [
        {
          blankLineAbove: 2,
          blankLineBelow: 2,
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\`



Paragraph`,
      options: [
        {
          blankLineAbove: 2,
          blankLineBelow: 3,
        },
      ],
    },

    {
      name: '`blankLineAbove` and `blankLineBelow` options - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options - with nested blockquote',
      code: `> >
> > \`\`\`
> > code block 1
> > \`\`\`
> >`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
    },
  ],

  invalid: [
    // option: `style` - `consistent` style
    {
      name: '`consistent` style - `indent` 1',
      code: `
    code block 1

\`\`\`
code block 2
\`\`\``,
      errors: [
        {
          messageId: 'style',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`consistent` style - `indent` 2',
      code: `
    code block 1

~~~
code block 2
~~~`,
      errors: [
        {
          messageId: 'style',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`consistent` style - `fence-backtick` 1',
      code: `
\`\`\`
code block 1
\`\`\`

    code block 2`,
      output: `
\`\`\`
code block 1
\`\`\`

\`\`\`
code block 2
\`\`\``,
      errors: [
        {
          messageId: 'style',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 17,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`consistent` style - `fence-backtick` 2',
      code: `
\`\`\`
code block 1
\`\`\`

~~~
code block 2
~~~`,
      output: `
\`\`\`
code block 1
\`\`\`

\`\`\`
code block 2
\`\`\``,
      errors: [
        {
          messageId: 'style',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 4,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`consistent` style - `fence-tilde` 1',
      code: `
~~~
code block 1
~~~

    code block 2`,
      output: `
~~~
code block 1
~~~

~~~
code block 2
~~~`,
      errors: [
        {
          messageId: 'style',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 17,
          data: { style: 'fence-tilde' },
        },
      ],
    },
    {
      name: '`consistent` style - `fence-tilde` 2',
      code: `
~~~
code block 1
~~~

\`\`\`
code block 2
\`\`\``,
      output: `
~~~
code block 1
~~~

~~~
code block 2
~~~`,
      errors: [
        {
          messageId: 'style',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 4,
          data: { style: 'fence-tilde' },
        },
      ],
    },

    // option: `style` - `indent` style
    {
      name: '`indent` style',
      code: `
\`\`\`
code block 1
\`\`\`

~~~
code block 2
~~~`,
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { style: 'indent' },
        },
        {
          messageId: 'style',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`indent` style - fenced code with language and meta',
      code: `
\`\`\` js meta
code block 1
\`\`\``,
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`indent` style - tilde-fenced code with tilde language',
      code: `
~~~ ~
code block 1
~~~`,
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`indent` style - fenced code with an HTML entity language',
      code: `
~~~ &amp; meta
code block 1
~~~`,
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`indent` style - blockquoted fenced code with an HTML entity language',
      code: `
> ~~~ &amp; meta
> code block 1
> ~~~`,
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 6,
          data: { style: 'indent' },
        },
      ],
    },
    {
      name: '`indent` style - suggest indentation for a backtick fence',
      code: '```js meta\ncode\n```',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [
            {
              messageId: 'suggestFenceToIndent',
              output: '    code',
            },
          ],
        },
      ],
    },
    {
      name: '`indent` style - preserve CRLF between code lines',
      code: '~~~js meta\r\na\r\nb\r\n~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [
            {
              messageId: 'suggestFenceToIndent',
              output: '    a\r\n    b',
            },
          ],
        },
      ],
    },
    {
      name: '`indent` style - paragraph before the fence',
      code: 'Before\n\n~~~js meta\ncode\n~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },
    {
      name: '`indent` style - trailing whitespace that would become part of the code',
      code: '~~~js meta\ncode\n~~~\n\n    \t',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },
    {
      name: '`indent` style - indented opening fence',
      code: ' ~~~js meta\ncode\n~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 2,
          endLine: 1,
          endColumn: 5,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },
    {
      name: '`indent` style - longer closing fence',
      code: '~~~js meta\ncode\n~~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },
    {
      name: '`indent` style - blank line inside fenced code',
      code: '~~~js meta\na\n\nb\n~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },
    {
      name: '`indent` style - source differs from the parsed code due to a null character',
      code: '~~~js meta\na\0b\n~~~',
      options: [{ style: 'indent' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'indent' },
          suggestions: [],
        },
      ],
    },

    // option: `style` - `fence-backtick` style
    {
      name: '`fence-backtick` style',
      code: `
    code block 1

~~~
code block 2
~~~`,
      output: `
\`\`\`
code block 1
\`\`\`

\`\`\`
code block 2
\`\`\``,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 17,
          data: { style: 'fence-backtick' },
        },
        {
          messageId: 'style',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - indented code with CRLF and trailing spaces',
      code: '    code  \r\n      more\r\n',
      output: '```\ncode  \r\n  more\n```\r\n',
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 11,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - shared CRLF setting inserts CRLF around code and preserves internal LFs',
      code: '    first\n    second\n',
      output: '```\r\nfirst\nsecond\r\n```\n',
      options: [{ style: 'fence-backtick' }],
      settings: { md: { newline: 'CRLF' } },
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 10,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - indented code immediately after a heading',
      code: '# Heading\n    code',
      output: '# Heading\n```\ncode\n```',
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 9,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - second line indented with a tab',
      code: '    code\n\tmore',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - trailing indented blank line omitted from the code value',
      code: '    code\n    \n',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - extra indentation and a tab in the code',
      code: '     a\tb',
      output: '```\n a\tb\n```',
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - multiline indented code',
      code: `
    code block 1
    code block 2`,
      output: `
\`\`\`
code block 1
code block 2
\`\`\``,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 17,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - four-tilde fence with language, meta and CRLF',
      code: '~~~~js title="x.js"\r\nconst x = 1;\r\n~~~~',
      output: '````js title="x.js"\r\nconst x = 1;\r\n````',
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - backticks in the info string',
      code: '~~~js title=`x.js`\ncode\n~~~',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - blockquoted fenced code',
      code: '> ~~~\n> code\n> ~~~',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 6,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - indented opening fence',
      code: ' ~~~\ncode\n~~~',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 2,
          endLine: 1,
          endColumn: 5,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - lone opening fence',
      code: '~~~',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'fence-backtick' },
        },
      ],
    },
    {
      name: '`fence-backtick` style - longer closing fence',
      code: '~~~\ncode\n~~~~',
      output: null,
      options: [{ style: 'fence-backtick' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'fence-backtick' },
        },
      ],
    },

    // option: `style` - `fence-tilde` style
    {
      name: '`fence-tilde` style',
      code: `
    code block 1

\`\`\`
code block 2
\`\`\``,
      output: `
~~~
code block 1
~~~

~~~
code block 2
~~~`,
      options: [{ style: 'fence-tilde' }],
      errors: [
        {
          messageId: 'style',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 17,
          data: { style: 'fence-tilde' },
        },
        {
          messageId: 'style',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { style: 'fence-tilde' },
        },
      ],
    },
    {
      name: '`fence-tilde` style - blockquoted indented code',
      code: '>     code',
      output: null,
      options: [{ style: 'fence-tilde' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 11,
          data: { style: 'fence-tilde' },
        },
      ],
    },
    {
      name: '`fence-tilde` style - indented code containing a single tilde',
      code: '    cd ~/projects',
      output: null,
      options: [{ style: 'fence-tilde' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 18,
          data: { style: 'fence-tilde' },
        },
      ],
    },
    {
      name: '`fence-tilde` style - single tilde in the code',
      code: '```sh\ncd ~/projects\n```',
      output: null,
      options: [{ style: 'fence-tilde' }],
      errors: [
        {
          messageId: 'style',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 4,
          data: { style: 'fence-tilde' },
        },
      ],
    },

    // option: `blankLineAbove`
    {
      name: '`blankLineAbove` option',
      code: `Paragraph
\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 1 }],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineAbove: 1 },
        },
      ],
    },
    {
      name: '`blankLineAbove` option',
      code: `Paragraph
\`\`\`
code block 1
\`\`\``,
      options: [{ blankLineAbove: 3 }],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineAbove: 3 },
        },
      ],
    },
    {
      name: '`blankLineAbove` option - fenced code with language',
      code: `Paragraph
\`\`\`js
code block 1
\`\`\``,
      options: [{ blankLineAbove: 1 }],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineAbove: 1 },
        },
      ],
    },

    // option: `blankLineBelow`
    // Report the last line of the code block, as highlighting only the trailing
    // code fence characters involves many edge cases that cannot be handled reliably.
    {
      name: '`blankLineBelow` option',
      code: `\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option',
      code: `\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [{ blankLineBelow: 3 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { blankLineBelow: 3 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - empty code block',
      code: `~~~
~~~
Paragraph`,
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - indented last line',
      code: '```\ncode block 1\n   ```\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - one trailing space',
      code: '```\ncode block 1\n``` \nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - three trailing spaces',
      code: '```\ncode block 1\n```   \nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - one trailing tab',
      code: '```\ncode block 1\n```\t\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - two trailing tabs',
      code: '```\ncode block 1\n```\t\t\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 6,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - mixed trailing spaces and tabs',
      code: '```\ncode block 1\n``` \t  \t\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 9,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - tilde-fenced code with trailing spaces',
      code: '~~~\ncode block 1\n~~~   \nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - longer tilde fence with trailing tabs',
      code: '~~~\ncode block 1\n~~~~~\t\t\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 8,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - blockquoted code with trailing tabs and spaces',
      code: '> ```\n> code block 1\n> ```\t \t  \n> Paragraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 11,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - unclosed blockquoted code',
      code: '> ~~~\n> code\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - unclosed blockquoted code with CRLF line endings',
      code: '> ~~~\r\n> code\r\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - unclosed blockquoted code containing a tilde',
      code: '> ~~~\n> code ~ content\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 17,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - unclosed code in a list',
      code: '- ~~~\n  code\n\nParagraph',
      options: [{ blankLineBelow: 2 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 1,
          data: { blankLineBelow: 2 },
        },
      ],
    },
    {
      name: '`blankLineBelow` option - empty unclosed blockquoted code',
      code: '> ~~~\nParagraph',
      options: [{ blankLineBelow: 1 }],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { blankLineBelow: 1 },
        },
      ],
    },

    // option: mixed
    {
      name: '`blankLineAbove` and `blankLineBelow` options',
      code: `Paragraph
\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineAbove: 1 },
        },
        {
          messageId: 'blankLineBelow',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options',
      code: `Paragraph

\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [
        {
          blankLineAbove: 2,
          blankLineBelow: 2,
        },
      ],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { blankLineAbove: 2 },
        },
        {
          messageId: 'blankLineBelow',
          line: 5,
          column: 1,
          endLine: 5,
          endColumn: 4,
          data: { blankLineBelow: 2 },
        },
      ],
    },

    {
      name: '`blankLineAbove` and `blankLineBelow` options - with blockquote',
      code: `> \\>
> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 6,
          data: { blankLineAbove: 1 },
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\`
> \\>`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
      errors: [
        {
          messageId: 'blankLineBelow',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 6,
          data: { blankLineBelow: 1 },
        },
      ],
    },
    {
      name: '`blankLineAbove` and `blankLineBelow` options - with a tilde fence',
      code: `Paragraph
~~~
const value = 1;
~~~
Paragraph`,
      options: [
        {
          blankLineAbove: 1,
          blankLineBelow: 1,
        },
      ],
      errors: [
        {
          messageId: 'blankLineAbove',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { blankLineAbove: 1 },
        },
        {
          messageId: 'blankLineBelow',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { blankLineBelow: 1 },
        },
      ],
    },
  ],
});

it('warns once when deprecated blank line options are enabled', async () => {
  // The rule tester may already have triggered the warning.
  vi.resetModules();
  const { default: freshRule } = await import('./consistent-code-style.js');
  using warn = vi.spyOn(console, 'warn').mockReturnValue(undefined);

  // ESLint v9's plugin types don't accept Markdown-specific rule contexts.
  const md = {
    rules: {
      'consistent-code-style': freshRule as {
        meta: typeof freshRule.meta;
        create: (context: unknown) => ReturnType<typeof freshRule.create>;
      },
    },
  };
  const verify = (options = {}) =>
    new Linter().verify('', {
      language: 'markdown/commonmark',
      plugins: { markdown, md },
      rules: { 'md/consistent-code-style': ['error', options] },
    });

  verify();
  expect(warn).not.toHaveBeenCalled();

  verify({ blankLineAbove: 1 });
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringMatching(
      "The `blankLineAbove` and `blankLineBelow` options of `md/consistent-code-style` are deprecated. Use `above` and `below` with `selector: 'code'` in `md/require-blank-line-around` instead. This option will be removed in either the v0.35.0 or v1.0.0 release.",
    ),
  );

  verify({ blankLineBelow: 1 });
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    "The `blankLineAbove` and `blankLineBelow` options of `md/consistent-code-style` are deprecated. Use `above` and `below` with `selector: 'code'` in `md/require-blank-line-around` instead. This option will be removed in either the v0.35.0 or v1.0.0 release.",
  );
});
