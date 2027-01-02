/**
 * @fileoverview Test for `no-consecutive-blank-line.ts`.
 * @author lumir(lumirlumir)
 * NOTE: All test cases have been verified against `markdownlint`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './no-consecutive-blank-line.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('no-consecutive-blank-line', rule, {
  valid: [
    '',
    '  ',
    'foo',
    // Basic
    `foo

bar`,
    `foo
\t \t
bar`,

    // `max` option
    {
      code: `foo

bar`,
      options: [{ max: 1 }],
    },
    {
      code: `foo


bar`,
      options: [{ max: 2 }],
    },

    // `checkInBlockquote` option
    {
      name: '`checkInBlockquote: true` allows a single blank line in a blockquote',
      code: `> foo
>
> bar`,
    },
    {
      name: '`checkInBlockquote: true` resets the blank line count when entering a blockquote',
      code: `foo

>`,
    },
    {
      name: '`checkInBlockquote: true` resets the blank line count when leaving a blockquote',
      code: `>

bar`,
    },
    {
      name: '`checkInBlockquote: true` allows a single blank line in a nested blockquote',
      code: `> > foo
> >
> > bar`,
    },
    {
      name: '`checkInBlockquote: true` counts blank lines separately at each blockquote depth',
      code: `foo

>
> >
>

bar`,
    },
    {
      name: '`checkInBlockquote: true` counts blank lines separately in adjacent blockquotes at the same depth',
      code: `- >
  >
>`,
    },
    {
      name: '`checkInBlockquote: true` skips fenced code in a blockquote by default',
      code: `> ~~~js
>
>
> ~~~`,
    },
    {
      name: '`checkInBlockquote: true` skips math blocks in a blockquote by default',
      code: `> $$
>
>
> $$`,
      languageOptions: { math: true },
    },
    {
      name: '`checkInBlockquote: true` preserves blank lines in adjacent code and math blocks',
      code: `> ~~~js
>
>
> ~~~
> $$
>
>
> $$`,
      languageOptions: { math: true },
    },

    {
      name: '`checkInBlockquote: false` allows consecutive blank lines in blockquotes',
      code: `> foo
>
>
> bar`,
      options: [{ checkInBlockquote: false }],
    },

    // `skipCode` option
    {
      code: `\`\`\`


\`\`\``,
      options: [{ skipCode: true }],
    },
    {
      name: '`skipCode: true` option skips consecutive blank lines in indented code',
      code: '    foo\n    \n    \n    bar',
      options: [{ skipCode: true }],
    },
    {
      code: `\`\`\`md
foo


bar
\`\`\``,
      options: [{ skipCode: ['md'] }],
    },
    {
      name: '`skipCode: ["md"]` option does not connect blank lines around matched fenced code',
      code: `foo

\`\`\`md


\`\`\`

bar`,
      options: [{ skipCode: ['md'] }],
    },
    {
      code: `\`\`\`md
foo


bar
\`\`\`

\`\`\`txt
baz


qux
\`\`\``,
      options: [{ skipCode: ['md', 'txt'] }],
    },

    // `skipMath` option
    {
      name: '`skipMath: true` default skips consecutive blank lines in math blocks',
      code: `$$
a = b


c = d
$$`,
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true` option skips consecutive blank lines in math blocks',
      code: `$$


a = b


c = d


$$`,
      options: [{ skipMath: true }],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true` only skips blank lines inside math blocks',
      code: `foo

$$
a = b


c = d
$$

bar`,
      options: [{ skipMath: true }],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true` skips consecutive blank lines in multiple math blocks',
      code: `$$
a = b


c = d
$$

foo

$$

x = y


z = w
$$`,
      options: [{ skipMath: true }],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true` skips math blocks independently of the `max` option',
      code: `foo


bar

$$

a = b

c = d
$$`,
      options: [
        {
          max: 2,
          skipMath: true,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true` skips math blocks when `skipCode: false`',
      code: `$$
a = b


c = d
$$`,
      options: [
        {
          skipCode: false,
          skipMath: true,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
  ],

  invalid: [
    // Basic
    {
      name: 'Consecutive blank lines are reported by default',
      code: `foo


bar`,
      output: `foo

bar`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Consecutive blank lines with CRLF line endings are reported by default',
      code: 'foo\r\n\r\n\r\nbar',
      output: 'foo\r\n\r\nbar',
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Multiple separate consecutive blank line groups are reported by default',
      code: `foo


bar


baz`,
      output: `foo

bar

baz`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 6,
          column: 1,
          endLine: 7,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Fully consecutive blank lines without content are reported by default',
      code: `




`,
      output: '',
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 5,
          column: 1,
          endLine: 6,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 6,
          column: 1,
          endLine: 7,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Leading consecutive blank lines are reported by default',
      code: `

foo`,
      output: `
foo`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 2,
          column: 1,
          endLine: 3,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Trailing consecutive blank lines are reported by default',
      code: `foo


`,
      output: `foo
`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Trailing consecutive blank lines with spaces and tabs are reported by default',
      code: `foo


  \t  `,
      output: `foo
`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: 'Trailing consecutive blank lines with spaces and tabs on multiple lines are reported by default',
      code: `foo


  \t\t
  \t  `,
      output: `foo
`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 5,
          column: 1,
          endLine: 6,
          endColumn: 1,
        },
      ],
    },

    // `checkInBlockquote` option
    {
      name: '`checkInBlockquote: true` reports consecutive blank lines in a blockquote',
      code: `> foo
>
>
> bar`,
      output: `> foo
>
> bar`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` treats a tab after a blockquote marker as whitespace',
      code: `> foo
>\t
>
> bar`,
      output: `> foo
>\t
> bar`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` preserves CRLF line endings when fixing a blockquote',
      code: '> foo\r\n>\r\n>\r\n> bar',
      output: '> foo\r\n>\r\n> bar',
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` reports the third consecutive blank line when `max: 2`',
      code: `> foo
>
>
>
> bar`,
      output: `> foo
>
>
> bar`,
      options: [{ max: 2 }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 2, s: 's', verb: 'are' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` reports consecutive blank lines in a nested blockquote',
      code: `> > foo
> >
> >
> > bar`,
      output: `> > foo
> >
> > bar`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` counts `>>` and `> >` as consecutive blank lines',
      code: `> > foo
>>
> >
> > bar`,
      output: `> > foo
>>
> > bar`,
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`checkInBlockquote: true` preserves the formatting of allowed blank lines in a nested blockquote',
      code: `> > foo
>>
> >\t
> >
> > bar`.replaceAll('\n', '\r\n'),
      output: `> > foo
>>
> >\t
> > bar`.replaceAll('\n', '\r\n'),
      options: [{ max: 2, checkInBlockquote: true }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 2, s: 's', verb: 'are' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },

    // `skipCode` option
    {
      name: '`skipCode: false` option checks consecutive blank lines in fenced code',
      code: `\`\`\`js
foo


bar
\`\`\``,
      output: `\`\`\`js
foo

bar
\`\`\``,
      options: [{ skipCode: false }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipCode: false` option checks consecutive blank lines in indented code',
      code: '    foo\n    \n    \n    bar',
      output: '    foo\n    \n    bar',
      options: [{ skipCode: false }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipCode: ["md"]` option checks consecutive blank lines in unannotated fenced code',
      code: `\`\`\`
foo


bar
\`\`\``,
      output: `\`\`\`
foo

bar
\`\`\``,
      options: [{ skipCode: ['md'] }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipCode: ["js"]` option checks consecutive blank lines in indented code',
      code: '    foo\n    \n    \n    bar',
      output: '    foo\n    \n    bar',
      options: [{ skipCode: ['js'] }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipCode: ["js", "ts"]` option checks consecutive blank lines in unmatched fenced code',
      code: `\`\`\`md
foo


bar
\`\`\``,
      output: `\`\`\`md
foo

bar
\`\`\``,
      options: [{ skipCode: ['js', 'ts'] }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },

    // `skipMath` option
    {
      name: '`skipMath: false` option checks consecutive blank lines in math blocks',
      code: `$$
a = b


c = d
$$`,
      output: `$$
a = b

c = d
$$`,
      options: [{ skipMath: false }],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: false` option checks consecutive blank lines at the start of math blocks',
      code: `$$


a = b
$$`,
      output: `$$

a = b
$$`,
      options: [{ skipMath: false }],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 3,
          column: 1,
          endLine: 4,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: false` option checks consecutive blank lines at the end of math blocks',
      code: `$$
a = b


$$`,
      output: `$$
a = b

$$`,
      options: [{ skipMath: false }],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: false` checks math blocks when `skipCode: true`',
      code: `\`\`\`
foo


bar
\`\`\`

$$
a = b


c = d
$$`,
      output: `\`\`\`
foo


bar
\`\`\`

$$
a = b

c = d
$$`,
      options: [
        {
          skipCode: true,
          skipMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 11,
          column: 1,
          endLine: 12,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: false` checks consecutive blank lines in multiple math blocks',
      code: `$$
a = b


c = d
$$

foo

$$
x = y


z = w
$$`,
      output: `$$
a = b

c = d
$$

foo

$$
x = y

z = w
$$`,
      options: [{ skipMath: false }],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 13,
          column: 1,
          endLine: 14,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: true` preserves math blocks when fixing trailing blank lines at EOF',
      code: `$$
a = b


c = d
$$


`,
      output: `$$
a = b


c = d
$$
`,
      options: [{ skipMath: true }],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 8,
          column: 1,
          endLine: 9,
          endColumn: 1,
        },
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 9,
          column: 1,
          endLine: 10,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`skipMath: true` does not skip math delimiters without math parsing',
      code: `$$
a = b


c = d
$$`,
      output: `$$
a = b

c = d
$$`,
      options: [{ skipMath: true }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 1, s: '', verb: 'is' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },

    // `max` option
    {
      name: '`max: 2` option reports the third consecutive blank line',
      code: `foo



bar`,
      output: `foo


bar`,
      options: [{ max: 2 }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 2, s: 's', verb: 'are' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`max: 2` option fixes trailing consecutive blank lines',
      code: 'foo\n\n\n  ',
      output: 'foo\n\n',
      options: [{ max: 2 }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 2, s: 's', verb: 'are' },
          line: 4,
          column: 1,
          endLine: 5,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`max: 5` option reports the sixth consecutive blank line',
      code: `foo






bar`,
      output: `foo





bar`,
      options: [{ max: 5 }],
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 5, s: 's', verb: 'are' },
          line: 7,
          column: 1,
          endLine: 8,
          endColumn: 1,
        },
      ],
    },
    {
      name: '`max: 2` option applies to math blocks when `skipMath: false`',
      code: `$$
a = b



c = d
$$`,
      output: `$$
a = b


c = d
$$`,
      options: [
        {
          max: 2,
          skipMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
      errors: [
        {
          messageId: 'noConsecutiveBlankLine',
          data: { max: 2, s: 's', verb: 'are' },
          line: 5,
          column: 1,
          endLine: 6,
          endColumn: 1,
        },
      ],
    },
  ],
});
