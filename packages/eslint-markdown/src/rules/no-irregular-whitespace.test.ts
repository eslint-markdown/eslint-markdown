/**
 * @fileoverview Test for `no-irregular-whitespace.ts`.
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './no-irregular-whitespace.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('no-irregular-whitespace', rule, {
  valid: [
    // Basic
    {
      name: 'Empty',
      code: '',
    },
    {
      name: 'Empty string',
      code: '  ',
    },
    {
      name: 'irregular whitespace in code - 1',
      code: `
\`\`\`js
\f\v\u0085\ufeff\u00a0\u1680\u180e\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u200b\u202f\u205f\u3000\u2028\u2029
\`\`\``,
    },
    {
      name: 'irregular whitespace in code - 2',
      code: `
\`\`\`js\u2028
console.log(\u200b'Hello World');
\`\`\``,
    },
    {
      name: 'irregular whitespace in inline code',
      code: `\`console.log(\u200b'Hello World')\`

\`console.log(\u202f'Hello World')\``,
    },

    // Options
    {
      name: '`allow`',
      code: '1\u00852\u00A0',
      options: [
        {
          allow: ['\u0085', '\u00A0'],
        },
      ],
    },
    {
      name: "`skipCode: ['md']`",
      code: `\`\`\`md
\f\v\u0085\ufeff\u00a0\u1680\u180e\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u200b\u202f\u205f\u3000\u2028\u2029
\`\`\``,
      options: [
        {
          skipCode: ['md'],
        },
      ],
    },
    {
      name: "`skipCode: ['txt']`",
      code: `\`\`\`txt
\f\v\u0085\ufeff\u00a0\u1680\u180e\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u200b\u202f\u205f\u3000\u2028\u2029
\`\`\``,
      options: [
        {
          skipCode: ['txt'],
        },
      ],
    },
    {
      name: '`skipMath: true` - math block should be skipped',
      code: `$$
x\u2009y
$$`,
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipInlineMath: true` - inline math should be skipped',
      code: '$a\u2009b$',
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true, skipInlineMath: true` - math regions should be skipped',
      code: `$$
x\u202Fy
$$

$a\u2009b$`,
      options: [
        {
          skipMath: true,
          skipInlineMath: true,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true, skipInlineMath: false` - math block is skipped',
      code: `$$
x\u2009y
$$`,
      options: [
        {
          skipMath: true,
          skipInlineMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: false, skipInlineMath: true` - inline math is skipped',
      code: '$a\u2009b$',
      options: [
        {
          skipMath: false,
          skipInlineMath: true,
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
      name: 'irregular whitespace',
      code: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 2,
          endLine: 2,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+000C',
          },
          suggestions: [
            {
              output: `
12\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+000C' },
            },
            {
              output: `
1 2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+000C' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 4,
          endLine: 2,
          endColumn: 5,
          data: {
            irregularWhitespace: 'U+000B',
          },
          suggestions: [
            {
              output: `
1\f23\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+000B' },
            },
            {
              output: `
1\f2 3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+000B' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 6,
          endLine: 2,
          endColumn: 7,
          data: {
            irregularWhitespace: 'U+0085',
          },
          suggestions: [
            {
              output: `
1\f2\v34\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+0085' },
            },
            {
              output: `
1\f2\v3 4\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+0085' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 8,
          endLine: 2,
          endColumn: 9,
          data: {
            irregularWhitespace: 'U+FEFF',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u008545\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+FEFF' },
            },
            {
              output: `
1\f2\v3\u00854 5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+FEFF' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 10,
          endLine: 2,
          endColumn: 11,
          data: {
            irregularWhitespace: 'U+00A0',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff56\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+00A0' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5 6\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+00A0' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 12,
          endLine: 2,
          endColumn: 13,
          data: {
            irregularWhitespace: 'U+1680',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a067\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+1680' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06 7\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+1680' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 14,
          endLine: 2,
          endColumn: 15,
          data: {
            irregularWhitespace: 'U+180E',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u168078\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+180E' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807 8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+180E' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 16,
          endLine: 2,
          endColumn: 17,
          data: {
            irregularWhitespace: 'U+2000',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e89\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2000' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8 9\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2000' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 18,
          endLine: 2,
          endColumn: 19,
          data: {
            irregularWhitespace: 'U+2001',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u200090\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2001' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009 0\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2001' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 20,
          endLine: 2,
          endColumn: 21,
          data: {
            irregularWhitespace: 'U+2002',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2002' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u0020
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2002' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 2,
          endLine: 3,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+2003',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
12\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2003' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1 2\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2003' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 4,
          endLine: 3,
          endColumn: 5,
          data: {
            irregularWhitespace: 'U+2004',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u200323\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2004' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032 3\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2004' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 6,
          endLine: 3,
          endColumn: 7,
          data: {
            irregularWhitespace: 'U+2005',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u200434\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2005' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043 4\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2005' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 8,
          endLine: 3,
          endColumn: 9,
          data: {
            irregularWhitespace: 'U+2006',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u200545\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2006' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054 5\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2006' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 10,
          endLine: 3,
          endColumn: 11,
          data: {
            irregularWhitespace: 'U+2007',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u200656\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2007' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065 6\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2007' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 12,
          endLine: 3,
          endColumn: 13,
          data: {
            irregularWhitespace: 'U+2008',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u200767\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2008' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076 7\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2008' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 14,
          endLine: 3,
          endColumn: 15,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u200878\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087 8\u200a9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 16,
          endLine: 3,
          endColumn: 17,
          data: {
            irregularWhitespace: 'U+200A',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u200989\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+200A' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098 9\u200b0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+200A' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 18,
          endLine: 3,
          endColumn: 19,
          data: {
            irregularWhitespace: 'U+200B',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a90\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+200B' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9 0\u202f
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+200B' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 20,
          endLine: 3,
          endColumn: 21,
          data: {
            irregularWhitespace: 'U+202F',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+202F' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u0020
1\u205f2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+202F' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 4,
          column: 2,
          endLine: 4,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+205F',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
12\u30003\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+205F' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1 2\u30003\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+205F' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 4,
          column: 4,
          endLine: 4,
          endColumn: 5,
          data: {
            irregularWhitespace: 'U+3000',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f23\u20284\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+3000' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2 3\u20284\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+3000' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 4,
          column: 6,
          endLine: 4,
          endColumn: 7,
          data: {
            irregularWhitespace: 'U+2028',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u300034\u2029`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2028' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003 4\u2029`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2028' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 4,
          column: 8,
          endLine: 4,
          endColumn: 9,
          data: {
            irregularWhitespace: 'U+2029',
          },
          suggestions: [
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2029' },
            },
            {
              output: `
1\f2\v3\u00854\ufeff5\u00a06\u16807\u180e8\u20009\u20010\u2002
1\u20032\u20043\u20054\u20065\u20076\u20087\u20098\u200a9\u200b0\u202f
1\u205f2\u30003\u20284 `,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2029' },
            },
          ],
        },
      ],
    },
    {
      name: 'Irregular whitespace in inline code',
      code: '`\v`\v',
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 4,
          endLine: 1,
          endColumn: 5,
          data: {
            irregularWhitespace: 'U+000B',
          },
          suggestions: [
            {
              output: '`\v`',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+000B' },
            },
            {
              output: '`\v` ',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+000B' },
            },
          ],
        },
      ],
    },
    {
      name: 'Suggestions change only the reported character in adjacent irregular whitespace',
      code: 'Mark\u200B\u00A0down',
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 5,
          endLine: 1,
          endColumn: 6,
          data: { irregularWhitespace: 'U+200B' },
          suggestions: [
            {
              output: 'Mark\u00A0down',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+200B' },
            },
            {
              output: 'Mark \u00A0down',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+200B' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 6,
          endLine: 1,
          endColumn: 7,
          data: { irregularWhitespace: 'U+00A0' },
          suggestions: [
            {
              output: 'Mark\u200Bdown',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+00A0' },
            },
            {
              output: 'Mark\u200B down',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+00A0' },
            },
          ],
        },
      ],
    },

    // Options
    {
      name: '`allow`',
      code: '1\u00852\u00A03\u1680',
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 6,
          endLine: 1,
          endColumn: 7,
          data: {
            irregularWhitespace: 'U+1680',
          },
          suggestions: [
            {
              output: '1\u00852\u00A03',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+1680' },
            },
            {
              output: '1\u00852\u00A03 ',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+1680' },
            },
          ],
        },
      ],
      options: [
        {
          allow: ['\u0085', '\u00A0'],
        },
      ],
    },
    {
      name: '`skipCode: false`',
      code: `
\`\`\`js
console.log(\u200b'Hello World');
\`\`\``,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 3,
          column: 13,
          endLine: 3,
          endColumn: 14,
          data: {
            irregularWhitespace: 'U+200B',
          },
          suggestions: [
            {
              output: `
\`\`\`js
console.log('Hello World');
\`\`\``,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+200B' },
            },
            {
              output: `
\`\`\`js
console.log( 'Hello World');
\`\`\``,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+200B' },
            },
          ],
        },
      ],
      options: [
        {
          skipCode: false,
        },
      ],
    },
    {
      name: "`skipCode: ['js', 'ts']`",
      code: `\`\`\`md
Foo\u00a0Bar
\`\`\`

    code block with\u2000NQSP`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 4,
          endLine: 2,
          endColumn: 5,
          data: {
            irregularWhitespace: 'U+00A0',
          },
          suggestions: [
            {
              output: `\`\`\`md
FooBar
\`\`\`

    code block with\u2000NQSP`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+00A0' },
            },
            {
              output: `\`\`\`md
Foo Bar
\`\`\`

    code block with\u2000NQSP`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+00A0' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 5,
          column: 20,
          endLine: 5,
          endColumn: 21,
          data: {
            irregularWhitespace: 'U+2000',
          },
          suggestions: [
            {
              output: `\`\`\`md
Foo\u00a0Bar
\`\`\`

    code block withNQSP`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2000' },
            },
            {
              output: `\`\`\`md
Foo\u00a0Bar
\`\`\`

    code block with NQSP`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2000' },
            },
          ],
        },
      ],
      options: [
        {
          skipCode: ['js', 'ts'],
        },
      ],
    },
    {
      name: '`skipInlineCode: false`',
      code: "`console.log(\u200b'Hello World')`",
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 14,
          endLine: 1,
          endColumn: 15,
          data: {
            irregularWhitespace: 'U+200B',
          },
          suggestions: [
            {
              output: "`console.log('Hello World')`",
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+200B' },
            },
            {
              output: "`console.log( 'Hello World')`",
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+200B' },
            },
          ],
        },
      ],
      options: [
        {
          skipInlineCode: false,
        },
      ],
    },
    {
      name: '`skipMath: false` - math block should not be skipped',
      code: `$$
x\u2009y
$$`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 2,
          endLine: 2,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: '$$\nxy\n$$',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: '$$\nx y\n$$',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
      ],
      options: [
        {
          skipMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipInlineMath: false` - inline math should not be skipped',
      code: '$x\u202Fy$',
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 3,
          endLine: 1,
          endColumn: 4,
          data: {
            irregularWhitespace: 'U+202F',
          },
          suggestions: [
            {
              output: '$xy$',
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+202F' },
            },
            {
              output: '$x y$',
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+202F' },
            },
          ],
        },
      ],
      options: [
        {
          skipInlineMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: false, skipInlineMath: true` - math block is reported but inline math is skipped',
      code: `$$
x\u2009y
$$

$a\u2009b$`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 2,
          endLine: 2,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: `$$
xy
$$

$a\u2009b$`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: `$$
x y
$$

$a\u2009b$`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
      ],
      options: [
        {
          skipMath: false,
          skipInlineMath: true,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true, skipInlineMath: false` - inline math is reported but math block is skipped',
      code: `$$
x\u2009y
$$

$a\u2009b$`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 5,
          column: 3,
          endLine: 5,
          endColumn: 4,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: `$$
x\u2009y
$$

$ab$`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: `$$
x\u2009y
$$

$a b$`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
      ],
      options: [
        {
          skipMath: true,
          skipInlineMath: false,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true, skipInlineMath: true` - whitespace in surrounding prose is reported',
      code: `Prose\u2009with whitespace

$$
x\u2009y
$$

$a\u2009b$`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 1,
          column: 6,
          endLine: 1,
          endColumn: 7,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: `Prosewith whitespace

$$
x\u2009y
$$

$a\u2009b$`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: `Prose with whitespace

$$
x\u2009y
$$

$a\u2009b$`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
      ],
      options: [
        {
          skipMath: true,
          skipInlineMath: true,
        },
      ],
      languageOptions: {
        math: true,
      },
    },
    {
      name: '`skipMath: true, skipInlineMath: true` - delimiters in plain text are not excluded when math parsing is disabled',
      code: `$$
x\u2009y
$$

$a\u202Fb$`,
      errors: [
        {
          messageId: 'noIrregularWhitespace',
          line: 2,
          column: 2,
          endLine: 2,
          endColumn: 3,
          data: {
            irregularWhitespace: 'U+2009',
          },
          suggestions: [
            {
              output: `$$
xy
$$

$a\u202Fb$`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+2009' },
            },
            {
              output: `$$
x y
$$

$a\u202Fb$`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+2009' },
            },
          ],
        },
        {
          messageId: 'noIrregularWhitespace',
          line: 5,
          column: 3,
          endLine: 5,
          endColumn: 4,
          data: {
            irregularWhitespace: 'U+202F',
          },
          suggestions: [
            {
              output: `$$
x\u2009y
$$

$ab$`,
              messageId: 'suggestRemove',
              data: { irregularWhitespace: 'U+202F' },
            },
            {
              output: `$$
x\u2009y
$$

$a b$`,
              messageId: 'suggestReplaceWithSpace',
              data: { irregularWhitespace: 'U+202F' },
            },
          ],
        },
      ],
      options: [
        {
          skipMath: true,
          skipInlineMath: true,
        },
      ],
    },
  ],
});
