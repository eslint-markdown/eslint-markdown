/**
 * @fileoverview Test for `require-blank-line-around.ts`.
 * @author 이규환(lee-kyu-hwan)
 * @author lumir(lumirlumir)
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import ruleTester from '../tests/rule-tester.js';
import rule from './require-blank-line-around.js';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

ruleTester('require-blank-line-around', rule, {
  valid: [
    {
      name: 'Empty',
      code: '',
    },
    {
      name: 'Empty string',
      code: '  ',
    },

    // `code` - `above` option
    {
      name: 'Code: `above` option - `markdownlint` `MD031` does not check indented code blocks, so no error is reported',
      code: `# Heading
    code block 1`,
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `
\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `

\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: 2, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `
\`\`\`
code block 1
\`\`\``, // Start of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: 2, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `

\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 2, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `


\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 2, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `Paragraph

\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 2, below: false }],
    },
    {
      name: 'Code: `above` option - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
    },
    {
      name: 'Code: `above` option - with nested blockquote',
      code: `> >
> > \`\`\`
> > code block 1
> > \`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
    },

    // `code` - `below` option
    {
      name: 'Code: `below` option - `markdownlint` `MD031` does not check indented code blocks, so no error is reported',
      code: `    code block 1
# Heading`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // End of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`
`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\``, // End of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: false, below: 2 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`
`, // End of file is skipped for blank line check, so no error is reported.
      options: [{ selector: 'code', above: false, below: 2 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

`,
      options: [{ selector: 'code', above: false, below: 2 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`


`,
      options: [{ selector: 'code', above: false, below: 2 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - `markdownlint` example',
      code: `\`\`\`
code block 1
\`\`\`


Paragraph`,
      options: [{ selector: 'code', above: false, below: 2 }],
    },
    {
      name: 'Code: `below` option - with blockquote',
      code: `> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },
    {
      name: 'Code: `below` option - with nested blockquote',
      code: `> > \`\`\`
> > code block 1
> > \`\`\`
> >`,
      options: [{ selector: 'code', above: false, below: 1 }],
    },

    // `code` - `above` and `below` options (mixed)
    {
      name: 'Code: `above` and `below` options - `markdownlint` example',
      code: `Paragraph

\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\`


Paragraph`,
      options: [
        {
          selector: 'code',
          above: 2,
          below: 2,
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - `markdownlint` example',
      code: `Paragraph


\`\`\`
code block 1
\`\`\`



Paragraph`,
      options: [
        {
          selector: 'code',
          above: 2,
          below: 3,
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - with nested blockquote',
      code: `> >
> > \`\`\`
> > code block 1
> > \`\`\`
> >`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
    },

    // `heading`
    {
      name: 'Heading: accepts blank lines around an ATX heading',
      code: `Introduction

# Overview

Paragraph`,
      options: ['heading'],
    },
    {
      name: 'Heading: accepts blank lines around a closed ATX heading',
      code: `Introduction

# Overview #

Paragraph`,
      options: ['heading'],
    },
    {
      name: 'Heading: accepts blank lines around a Setext heading',
      code: `Introduction

Details
-------

Paragraph`,
      options: ['heading'],
    },

    // heading - ESQuery Selectors
    {
      name: 'Heading: depths below one match no headings',
      code: `# H1
## H2
### H3
#### H4
##### H5
###### H6
Text`,
      options: ['heading[depth<1]'],
    },
    {
      name: 'Heading: depths above six match no headings',
      code: `# H1
## H2
### H3
#### H4
##### H5
###### H6
Text`,
      options: ['heading[depth>6]'],
    },
    {
      name: 'Heading: a level two heading is outside both configured depth ranges',
      code: `Introduction
## Details
Paragraph`,
      options: ['heading[depth<2]', 'heading[depth>=3]'],
    },

    // `heading` - `checkAfterFrontmatter` option
    {
      name: 'Heading: accepts a heading directly after YAML front matter by default',
      code: `---
title: Example
---
# Heading`,
      languageOptions: { frontmatter: 'yaml' },
      options: ['heading'],
    },
    {
      name: 'Heading: accepts a heading directly after TOML front matter by default',
      code: `+++
title = "Example"
+++
# Heading`,
      languageOptions: { frontmatter: 'toml' },
      options: ['heading'],
    },
    {
      name: 'Heading: accepts a heading directly after JSON front matter by default',
      code: `---
{"title": "Example"}
---
# Heading`,
      languageOptions: { frontmatter: 'json' },
      options: ['heading'],
    },

    // `list`
    {
      name: 'List: nested items and a lazy continuation in a list spanning the document',
      code: `1. first
    - nested
2. second
lazy continuation`,
      options: ['list'],
    },
    {
      name: 'List: a blockquote marker supplies the blank line below the list',
      code: `> - item
>
> # Heading`,
      options: ['list'],
    },

    // `list` - `checkAfterFrontmatter` option
    {
      name: 'List: accepts a list directly after YAML front matter by default',
      code: `---
title: Example
---
- Item`,
      languageOptions: { frontmatter: 'yaml' },
      options: ['list'],
    },
    {
      name: 'List: accepts a list directly after TOML front matter by default',
      code: `+++
title = "Example"
+++
- Item`,
      languageOptions: { frontmatter: 'toml' },
      options: ['list'],
    },
    {
      name: 'List: accepts a list directly after JSON front matter by default',
      code: `---
{"title": "Example"}
---
- Item`,
      languageOptions: { frontmatter: 'json' },
      options: ['list'],
    },

    // `math`
    {
      name: 'Math: accepts blank lines around a math block',
      code: `Introduction

$$
x = y
$$

Paragraph`,
      languageOptions: { math: true },
      options: ['math'],
    },
    {
      name: 'Math: ignores inline math within a paragraph',
      code: `Introduction
The value is $x$.
Paragraph`,
      languageOptions: { math: true },
      options: ['math'],
    },

    // `math` - `checkAfterFrontmatter` option
    {
      name: 'Math: accepts a math block directly after YAML front matter by default',
      code: `---
title: Example
---
$$
x = y
$$`,
      languageOptions: { frontmatter: 'yaml', math: true },
      options: ['math'],
    },
    {
      name: 'Math: accepts a math block directly after TOML front matter by default',
      code: `+++
title = "Example"
+++
$$
x = y
$$`,
      languageOptions: { frontmatter: 'toml', math: true },
      options: ['math'],
    },
    {
      name: 'Math: accepts a math block directly after JSON front matter by default',
      code: `---
{"title": "Example"}
---
$$
x = y
$$`,
      languageOptions: { frontmatter: 'json', math: true },
      options: ['math'],
    },

    // `table`
    {
      name: 'Table: The selector string accepts one blank line on each side',
      code: `Paragraph

| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: The selector object accepts one blank line on each side',
      code: `Paragraph

| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table' }],
    },
    {
      name: 'Table: The selector object accepts one blank line on each side - `above: 1`',
      code: `Paragraph

| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: The selector object accepts one blank line on each side - `below: 1`',
      code: `Paragraph

| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: The selector object accepts one blank line on each side - `above: 1, below: 1`',
      code: `Paragraph

| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
    },
    {
      name: 'Table: A later table option can disable both checks inside a blockquote',
      code: `> Paragraph
> | a | b |
> | - | - |
> # Heading`,
      language: 'markdown/gfm',
      options: ['table', { selector: 'table', above: false, below: false }],
    },
    {
      name: 'Table: indented table',
      code: `Paragraph

  | a | b |
  | - | - |

# Heading`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: table-like text without a delimiter row',
      code: `Paragraph
| a | b |
Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: table-like text with a mismatched delimiter row',
      code: `Paragraph
| a | b |
| - |
Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: text directly below the delimiter row is parsed as a table row',
      code: `| a | b |
| - | - |
Paragraph

# Heading`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: table-like rows directly below a table are parsed as table rows',
      code: `| a |
| - |
| b |
| - |`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: with blockquote and text parsed as a table row',
      code: `> | a | b |
> | - | - |
> Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: text after adjacent blockquote markers is parsed as a table row',
      code: `>> | a | b |
>> | - | - |
>> Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: with list',
      code: `- Paragraph

  | a | b |
  | - | - |

  Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: with list and text parsed as a table row',
      code: `- Paragraph

  | a | b |
  | - | - |
  Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: with list in blockquote',
      code: `> - Paragraph
>
>   | a | b |
>   | - | - |
>
>   Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: with multiple tables',
      code: `| a |
| - |

| b |
| - |

Paragraph

| c |
| - |`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      // Start and end of file is skipped for blank line check,
      // so no error is reported.
      name: 'Table: `markdownlint` example',
      code: `| Header | Header |
| ------ | ------ |
| Cell   | Cell   |`,
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
This text is part of the table and the next line is blank

Some text`, // Text immediately following a table is part of the table, so no error is reported.
      language: 'markdown/gfm',
      options: ['table'],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `Some text

| Header | Header |
| ------ | ------ |
| Cell   | Cell   |

> Blockquote`,
      language: 'markdown/gfm',
      options: ['table'],
    },

    // `table` - `above` option
    {
      name: 'Table: `above: false` skips the check above the table',
      code: `Paragraph
| a | b |
| - | - |

# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: false }],
    },
    {
      name: 'Table: `above: 1` allows a table on the first line',
      code: `| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: `above: 2` allows a table on the first line',
      code: `| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2 }],
    },
    {
      name: 'Table: one blank line at the beginning of the file is enough even if `above` is `2`',
      code: `
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2 }],
    },
    {
      name: 'Table: 1 whitespace-only blank line above',
      code: `Paragraph
\x20\t
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: 2 blank lines above when 1 is required',
      code: `Paragraph


| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: 2 blank lines above',
      code: `Paragraph


| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2 }],
    },
    {
      name: 'Table: table-like text in a fenced code block',
      code: `Paragraph
\`\`\`
| a | b |
| - | - |
\`\`\``,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: with blockquote',
      code: `> Paragraph
>
> | a | b |
> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: with blockquote and a blank line with trailing whitespace',
      code: `> Paragraph
>\x20\x20
> | a | b |
> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: with blockquote and a blank line outside the blockquote',
      code: `Paragraph

> | a | b |
> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: with nested blockquote',
      code: `> > Paragraph
> >
> > | a | b |
> > | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: blank line with adjacent blockquote markers',
      code: `>> Paragraph
>>
>> | a | b |
>> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `# Blanks Around Tables

| Header | Header |
| ------ | ------ |
| Cell   | Cell   |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
    },

    // `table` - `below` option
    {
      name: 'Table: `below: false` skips the check below the table',
      code: `Paragraph

| a | b |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: false }],
    },
    {
      name: 'Table: trailing newline at the end of the file',
      code: `| a | b |
| - | - |
`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: `below: 1` allows a table on the last line',
      code: `| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: `below: 2` allows a table on the last line',
      code: `| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 2 }],
    },
    {
      name: 'Table: one blank line at the end of the file is enough even if `below` is 2',
      code: `| a | b |
| - | - |
`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 2 }],
    },
    {
      name: 'Table: 1 whitespace-only blank line below',
      code: `| a | b |
| - | - |
\x20\t
Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: 2 blank lines below when 1 is required',
      code: `| a | b |
| - | - |


Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: 2 blank lines below',
      code: `| a | b |
| - | - |


Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 2 }],
    },
    {
      name: 'Table: table-like text in a fenced code block',
      code: `\`\`\`
| a | b |
| - | - |
\`\`\`
Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: with blockquote',
      code: `> | a | b |
> | - | - |
>
> Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: with blockquote and a blank line with trailing whitespace',
      code: `> | a | b |
> | - | - |
>\x20\x20
> Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: with blockquote and a blank line outside the blockquote',
      code: `> | a | b |
> | - | - |

Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: with nested blockquote',
      code: `> > | a | b |
> > | - | - |
> >
> > Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: blank line with adjacent blockquote markers',
      code: `>> | a | b |
>> | - | - |
>>
>> Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `| Header | Header |
| ------ | ------ |
| Cell   | Cell   |

# Blanks Around Tables`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
    },

    // `table` - `above` and `below` options (mixed)
    {
      name: 'Table: 2 blank lines around a table',
      code: `Paragraph


| a | b |
| - | - |


Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2, below: 2 }],
    },
    {
      name: 'Table: different numbers of blank lines around a table',
      code: `Paragraph


| a | b |
| - | - |



Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2, below: 3 }],
    },
    {
      name: 'Table: with a table in a blockquote after a nested blockquote',
      code: `> > quote
>
> | a | b |
> | - | - |
>
> Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
    },

    // `table` - `checkAfterFrontmatter` option
    {
      name: 'Table: accepts a table directly after YAML front matter by default',
      code: `---
title: foo
---
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: { frontmatter: 'yaml' },
      options: ['table'],
    },
    {
      name: 'Table: accepts a table directly after TOML front matter by default',
      code: `+++
title = "Example"
+++
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: { frontmatter: 'toml' },
      options: ['table'],
    },
    {
      name: 'Table: accepts a table directly after JSON front matter by default',
      code: `---
{"title": "Example"}
---
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: { frontmatter: 'json' },
      options: ['table'],
    },

    // `thematicBreak`
    {
      name: 'Thematic break: accepts a separated break and ignores a Setext heading underline',
      code: `Title
---
Introduction

***

Conclusion`,
      options: ['thematicBreak'],
    },

    // `thematicBreak` - `checkAfterFrontmatter` option
    {
      name: 'Thematic break: accepts a thematic break directly after YAML front matter by default',
      code: `---
title: Example
---
***`,
      languageOptions: { frontmatter: 'yaml' },
      options: ['thematicBreak'],
    },
    {
      name: 'Thematic break: accepts a thematic break directly after TOML front matter by default',
      code: `+++
title = "Example"
+++
***`,
      languageOptions: { frontmatter: 'toml' },
      options: ['thematicBreak'],
    },
    {
      name: 'Thematic break: accepts a thematic break directly after JSON front matter by default',
      code: `---
{"title": "Example"}
---
***`,
      languageOptions: { frontmatter: 'json' },
      options: ['thematicBreak'],
    },
  ],

  invalid: [
    // `code` - `above` option
    {
      name: 'Code: `above` option',
      code: `Paragraph
\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `above` option',
      code: `Paragraph
\`\`\`
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 3, below: false }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', above: 3, s: 's' },
        },
      ],
    },
    {
      name: 'Code: `above` option - fenced code with language',
      code: `Paragraph
\`\`\`js
code block 1
\`\`\``,
      options: [{ selector: 'code', above: 1, below: false }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', above: 1, s: '' },
        },
      ],
    },

    // `code` - `below` option
    // Report the last line of the code block, as highlighting only the trailing
    // code fence characters involves many edge cases that cannot be handled reliably.
    {
      name: 'Code: `below` option',
      code: `\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option',
      code: `\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [{ selector: 'code', above: false, below: 3 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { selector: 'code', below: 3, s: 's' },
        },
      ],
    },
    {
      name: 'Code: `below` option - empty code block',
      code: `~~~
~~~
Paragraph`,
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - indented last line',
      code: '```\ncode block 1\n   ```\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - one trailing space',
      code: '```\ncode block 1\n``` \nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - three trailing spaces',
      code: '```\ncode block 1\n```   \nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - one trailing tab',
      code: '```\ncode block 1\n```\t\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 5,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - two trailing tabs',
      code: '```\ncode block 1\n```\t\t\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 6,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - mixed trailing spaces and tabs',
      code: '```\ncode block 1\n``` \t  \t\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 9,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - tilde-fenced code with trailing spaces',
      code: '~~~\ncode block 1\n~~~   \nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 7,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - longer tilde fence with trailing tabs',
      code: '~~~\ncode block 1\n~~~~~\t\t\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 8,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - blockquoted code with trailing tabs and spaces',
      code: '> ```\n> code block 1\n> ```\t \t  \n> Paragraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 11,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - unclosed blockquoted code',
      code: '> ~~~\n> code\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - unclosed blockquoted code with CRLF line endings',
      code: '> ~~~\r\n> code\r\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 7,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - unclosed blockquoted code containing a tilde',
      code: '> ~~~\n> code ~ content\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 17,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `below` option - unclosed code in a list',
      code: '- ~~~\n  code\n\nParagraph',
      options: [{ selector: 'code', above: false, below: 2 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 1,
          data: { selector: 'code', below: 2, s: 's' },
        },
      ],
    },
    {
      name: 'Code: `below` option - empty unclosed blockquoted code',
      code: '> ~~~\nParagraph',
      options: [{ selector: 'code', above: false, below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },

    // `code` - `above` and `below` options (mixed)
    {
      name: 'Code: `above` and `below` options',
      code: `Paragraph
\`\`\`
code block 1
\`\`\`
Paragraph`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options',
      code: `Paragraph

\`\`\`
code block 1
\`\`\`

Paragraph`,
      options: [
        {
          selector: 'code',
          above: 2,
          below: 2,
        },
      ],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 4,
          data: { selector: 'code', above: 2, s: 's' },
        },
        {
          messageId: 'below',
          line: 5,
          column: 1,
          endLine: 5,
          endColumn: 4,
          data: { selector: 'code', below: 2, s: 's' },
        },
      ],
    },

    {
      name: 'Code: `above` and `below` options - with blockquote',
      code: `> \\>
> \`\`\`
> code block 1
> \`\`\`
>`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 6,
          data: { selector: 'code', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - with blockquote',
      code: `>
> \`\`\`
> code block 1
> \`\`\`
> \\>`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
      errors: [
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 6,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Code: `above` and `below` options - with a tilde fence',
      code: `Paragraph
~~~
const value = 1;
~~~
Paragraph`,
      options: [
        {
          selector: 'code',
          above: 1,
          below: 1,
        },
      ],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'code', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { selector: 'code', below: 1, s: '' },
        },
      ],
    },

    // `heading`
    {
      name: 'Heading: reports a missing blank line above an ATX heading by default',
      code: `Introduction
# Overview`,
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 11,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a missing blank line below an ATX heading',
      code: `# Overview
Paragraph`,
      options: ['heading'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 11,
          data: { selector: 'heading', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a missing blank line above a closed ATX heading',
      code: `Introduction
# Overview #`,
      options: ['heading'],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 13,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a missing blank line below a closed ATX heading',
      code: `# Overview #
Paragraph`,
      options: ['heading'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 13,
          data: { selector: 'heading', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a missing blank line above a Setext heading',
      code: `***
Details
-------`,
      options: ['heading'],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 8,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a missing blank line below a Setext underline',
      code: `Details
-------
Paragraph`,
      options: ['heading'],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 8,
          data: { selector: 'heading', below: 1, s: '' },
        },
      ],
    },

    // heading - ESQuery Selectors
    {
      name: 'Heading: heading[depth=1] reports H1 and skips H2',
      code: `# H1
Text

## H2
Text`,
      options: ['heading[depth=1]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { selector: 'heading[depth=1]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth=2] reports H2 and skips H3',
      code: `## H2
Text

### H3
Text`,
      options: ['heading[depth=2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'heading[depth=2]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth=3] reports H3 and skips H4',
      code: `### H3
Text

#### H4
Text`,
      options: ['heading[depth=3]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 7,
          data: { selector: 'heading[depth=3]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth=4] reports H4 and skips H5',
      code: `#### H4
Text

##### H5
Text`,
      options: ['heading[depth=4]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 8,
          data: { selector: 'heading[depth=4]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth=5] reports H5 and skips H6',
      code: `##### H5
Text

###### H6
Text`,
      options: ['heading[depth=5]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { selector: 'heading[depth=5]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth=6] reports H6 and skips H5',
      code: `###### H6
Text

##### H5
Text`,
      options: ['heading[depth=6]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 10,
          data: { selector: 'heading[depth=6]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<2] reports H1 and skips H2',
      code: `# H1
Text

## H2
Text`,
      options: ['heading[depth<2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { selector: 'heading[depth<2]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<3] reports H2 and skips H3',
      code: `## H2
Text

### H3
Text`,
      options: ['heading[depth<3]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'heading[depth<3]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<4] reports H3 and skips H4',
      code: `### H3
Text

#### H4
Text`,
      options: ['heading[depth<4]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 7,
          data: { selector: 'heading[depth<4]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<5] reports H4 and skips H5',
      code: `#### H4
Text

##### H5
Text`,
      options: ['heading[depth<5]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 8,
          data: { selector: 'heading[depth<5]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<6] reports H5 and skips H6',
      code: `##### H5
Text

###### H6
Text`,
      options: ['heading[depth<6]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { selector: 'heading[depth<6]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=1] reports H1 and skips H2',
      code: `# H1
Text

## H2
Text`,
      options: ['heading[depth<=1]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { selector: 'heading[depth<=1]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=2] reports H2 and skips H3',
      code: `## H2
Text

### H3
Text`,
      options: ['heading[depth<=2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'heading[depth<=2]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=3] reports H3 and skips H4',
      code: `### H3
Text

#### H4
Text`,
      options: ['heading[depth<=3]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 7,
          data: { selector: 'heading[depth<=3]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=4] reports H4 and skips H5',
      code: `#### H4
Text

##### H5
Text`,
      options: ['heading[depth<=4]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 8,
          data: { selector: 'heading[depth<=4]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=5] reports H5 and skips H6',
      code: `##### H5
Text

###### H6
Text`,
      options: ['heading[depth<=5]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { selector: 'heading[depth<=5]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth<=6] reports H6',
      code: `###### H6
Text`,
      options: ['heading[depth<=6]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 10,
          data: { selector: 'heading[depth<=6]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>1] reports H2 and skips H1',
      code: `## H2
Text

# H1
Text`,
      options: ['heading[depth>1]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'heading[depth>1]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>2] reports H3 and skips H2',
      code: `### H3
Text

## H2
Text`,
      options: ['heading[depth>2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 7,
          data: { selector: 'heading[depth>2]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>3] reports H4 and skips H3',
      code: `#### H4
Text

### H3
Text`,
      options: ['heading[depth>3]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 8,
          data: { selector: 'heading[depth>3]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>4] reports H5 and skips H4',
      code: `##### H5
Text

#### H4
Text`,
      options: ['heading[depth>4]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { selector: 'heading[depth>4]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>5] reports H6 and skips H5',
      code: `###### H6
Text

##### H5
Text`,
      options: ['heading[depth>5]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 10,
          data: { selector: 'heading[depth>5]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=1] reports H1',
      code: `# H1
Text`,
      options: ['heading[depth>=1]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 5,
          data: { selector: 'heading[depth>=1]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=2] reports H2 and skips H1',
      code: `## H2
Text

# H1
Text`,
      options: ['heading[depth>=2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 6,
          data: { selector: 'heading[depth>=2]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=3] reports H3 and skips H2',
      code: `### H3
Text

## H2
Text`,
      options: ['heading[depth>=3]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 7,
          data: { selector: 'heading[depth>=3]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=4] reports H4 and skips H3',
      code: `#### H4
Text

### H3
Text`,
      options: ['heading[depth>=4]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 8,
          data: { selector: 'heading[depth>=4]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=5] reports H5 and skips H4',
      code: `##### H5
Text

#### H4
Text`,
      options: ['heading[depth>=5]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 9,
          data: { selector: 'heading[depth>=5]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: heading[depth>=6] reports H6 and skips H5',
      code: `###### H6
Text

##### H5
Text`,
      options: ['heading[depth>=6]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 10,
          data: { selector: 'heading[depth>=6]', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: requires two blank lines above level one and one above deeper headings',
      code: `Introduction

Overview
========

Paragraph
## Details`,
      options: [
        { selector: 'heading[depth=1]', above: 2 },
        { selector: 'heading[depth>1]', above: 1 },
      ],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 9,
          data: { selector: 'heading[depth=1]', above: 2, s: 's' },
        },
        {
          messageId: 'above',
          line: 7,
          column: 1,
          endLine: 7,
          endColumn: 11,
          data: { selector: 'heading[depth>1]', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: overlapping selectors each report a missing blank line below level two',
      code: `## Details
Paragraph`,
      options: ['heading', 'heading[depth<=2]'],
      errors: [
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 11,
          data: { selector: 'heading', below: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 1,
          column: 1,
          endLine: 1,
          endColumn: 11,
          data: { selector: 'heading[depth<=2]', below: 1, s: '' },
        },
      ],
    },

    // `heading` - `checkAfterFrontmatter` option
    {
      name: 'Heading: reports a heading directly after YAML front matter when the check is enabled',
      code: `---
title: Example
---
# Heading`,
      languageOptions: { frontmatter: 'yaml' },
      options: [{ selector: 'heading', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a heading directly after TOML front matter when the check is enabled',
      code: `+++
title = "Example"
+++
# Heading`,
      languageOptions: { frontmatter: 'toml' },
      options: [{ selector: 'heading', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Heading: reports a heading directly after JSON front matter when the check is enabled',
      code: `---
{"title": "Example"}
---
# Heading`,
      languageOptions: { frontmatter: 'json' },
      options: [{ selector: 'heading', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'heading', above: 1, s: '' },
        },
      ],
    },

    // `list`
    {
      name: 'List: missing blank line above an unordered list and below an ordered list',
      code: `Paragraph
- first

1. second
***`,
      options: ['list'],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 8,
          data: { selector: 'list', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'list', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'List: reports the last item when no blank line separates it from the heading in a blockquote - `below: 1`',
      code: `> - first
> - last
> # Heading`,
      options: [{ selector: 'list', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 9,
          data: { selector: 'list', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'List: report the last item when one quoted blank line below the list is too few - `below: 2`',
      code: `> - first
> - last
>
> # Heading`,
      options: [{ selector: 'list', below: 2 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 9,
          data: { selector: 'list', below: 2, s: 's' },
        },
      ],
    },

    // `list` - `checkAfterFrontmatter` option
    {
      name: 'List: reports a list directly after YAML front matter when the check is enabled',
      code: `---
title: Example
---
- Item`,
      languageOptions: { frontmatter: 'yaml' },
      options: [{ selector: 'list', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 7,
          data: { selector: 'list', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'List: reports a list directly after TOML front matter when the check is enabled',
      code: `+++
title = "Example"
+++
- Item`,
      languageOptions: { frontmatter: 'toml' },
      options: [{ selector: 'list', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 7,
          data: { selector: 'list', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'List: reports a list directly after JSON front matter when the check is enabled',
      code: `---
{"title": "Example"}
---
- Item`,
      languageOptions: { frontmatter: 'json' },
      options: [{ selector: 'list', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 7,
          data: { selector: 'list', above: 1, s: '' },
        },
      ],
    },

    // `math`
    {
      name: 'Math: reports a missing blank line above the opening fence by default',
      code: `Introduction
$$
x = y
$$`,
      options: ['math'],
      languageOptions: { math: true },
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 3,
          data: { selector: 'math', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Math: reports a missing blank line below the closing fence',
      code: `$$
x = y
$$
Paragraph`,
      options: ['math'],
      languageOptions: { math: true },
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 3,
          data: { selector: 'math', below: 1, s: '' },
        },
      ],
    },

    // `math` - `checkAfterFrontmatter` option
    {
      name: 'Math: reports a math block directly after YAML front matter when the check is enabled',
      code: `---
title: Example
---
$$
x = y
$$`,
      languageOptions: { frontmatter: 'yaml', math: true },
      options: [{ selector: 'math', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 3,
          data: { selector: 'math', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Math: reports a math block directly after TOML front matter when the check is enabled',
      code: `+++
title = "Example"
+++
$$
x = y
$$`,
      languageOptions: { frontmatter: 'toml', math: true },
      options: [{ selector: 'math', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 3,
          data: { selector: 'math', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Math: reports a math block directly after JSON front matter when the check is enabled',
      code: `---
{"title": "Example"}
---
$$
x = y
$$`,
      languageOptions: { frontmatter: 'json', math: true },
      options: [{ selector: 'math', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 3,
          data: { selector: 'math', above: 1, s: '' },
        },
      ],
    },

    // `table`
    {
      name: 'Table: paragraph directly above a table in the same nested blockquote',
      code: `> > Paragraph
> > | a | b |
> > | - | - |`,
      language: 'markdown/gfm',
      options: ['table'],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 14,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph in the outer blockquote directly below a table in a nested blockquote',
      code: `> > | a | b |
> > | - | - |
> Paragraph`,
      language: 'markdown/gfm',
      options: ['table'],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 14,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },

    // `table` - `above` option
    {
      name: 'Table: 1 blank line above when 2 are required',
      code: `Paragraph

| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2 }],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', above: 2, s: 's' },
        },
      ],
    },
    {
      name: 'Table: `below: false` only reports the missing blank line above',
      code: `Paragraph
| a | b |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: false }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank line above an indented table',
      code: `Paragraph
  | a | b |
  | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: reports only the first line of a table with multiple rows',
      code: `Paragraph
| a | b |
| - | - |
| c | d |
| e | f |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph outside the blockquote directly above the table',
      code: `Paragraph
> | a | b |
> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph directly above a table with adjacent blockquote markers',
      code: `>> Paragraph
>> | a | b |
>> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 4,
          endLine: 2,
          endColumn: 13,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph directly above a table in the same list item',
      code: `- Paragraph
  | a | b |
  | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: list item directly above a table in another list item',
      code: `- Paragraph
- | a | b |
  | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank line above a table in a list inside a blockquote',
      code: `> - Paragraph
> - | a | b |
>   | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 5,
          endLine: 2,
          endColumn: 14,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank lines above multiple tables',
      code: `Paragraph
| a |
| - |

Paragraph
| b |
| - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 6,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'above',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 6,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: heading directly above a table',
      code: `# Heading
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: reports a table only once even if multiple lines above are not blank',
      code: `Paragraph
Paragraph
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2 }],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', above: 2, s: 's' },
        },
      ],
    },
    {
      name: 'Table: paragraph directly above a table followed by text parsed as a table row',
      code: `Paragraph
| a | b |
| - | - |
Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph directly above a table in the same blockquote',
      code: `> Paragraph
> | a | b |
> | - | - |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: `markdownlint` example with text directly above a table',
      code: `Text
| Header | Header |
| ------ | ------ |
| Cell   | Cell   |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 20,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      // NOTE: Unlike `markdownlint`, this rule doesn't treat HTML comment lines as blank, which matches `consistent-code-style`.
      // see: https://github.com/DavidAnson/markdownlint/blob/v0.41.1/lib/md058.mjs#L25
      // see: https://github.com/DavidAnson/markdownlint/blob/v0.41.1/helpers/helpers.cjs#L142-L169
      name: 'Table: HTML comment directly above a table is not a blank line',
      code: `Text
<!-- prettier-ignore -->
| Header | Header |
| ------ | ------ |
| Cell   | Cell   |`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 20,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },

    // `table` - `below` option
    {
      name: 'Table: 1 blank line below when 2 are required',
      code: `| a | b |
| - | - |

Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 2 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 2, s: 's' },
        },
      ],
    },
    {
      name: 'Table: `above: false` only reports the missing blank line below',
      code: `Paragraph
| a | b |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: false }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank line below an indented table',
      code: `  | a | b |
  | - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: reports only the last line of a table with multiple rows',
      code: `| a | b |
| - | - |
| c | d |
| e | f |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: paragraph outside the blockquote directly below the table',
      code: `> | a | b |
> | - | - |
Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: heading directly below a table with adjacent blockquote markers',
      code: `>> | a | b |
>> | - | - |
>> # Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 13,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: heading directly below a table in the same list item',
      code: `- Paragraph

  | a | b |
  | - | - |
  # Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 12,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: list item directly below a table in another list item',
      code: `- | a | b |
  | - | - |
- Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank line below a table in a list inside a blockquote',
      code: `> - | a | b |
>   | - | - |
> - Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 14,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: missing blank lines below multiple tables',
      code: `| a |
| - |
# Heading

| b |
| - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 6,
          data: { selector: 'table', below: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 6,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: heading directly below a table',
      code: `| a | b |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: list directly below a table',
      code: `| a | b |
| - | - |
- item`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: thematic break directly below a table',
      code: `| a | b |
| - | - |
---`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: fenced code block directly below a table',
      code: `| a | b |
| - | - |
\`\`\`
code
\`\`\``,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: HTML directly below a table',
      code: `| a | b |
| - | - |
<div>html</div>`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      // This differs from `markdownlint`, but I think this behavior is more correct.
      name: 'Table: table after a blockquote is checked at the top level',
      code: `> quote

| a | b |
| - | - |
>`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: `markdownlint` example with a blockquote directly below a table',
      code: `| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
> Blockquote`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 20,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: `markdownlint` example with a nested blockquote directly below a quoted table',
      code: `> | Header | Header |
> | ------ | ------ |
> | Cell   | Cell   |
> > Blockquote`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 22,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      // NOTE: Unlike `markdownlint`, this rule doesn't treat HTML comment lines as blank, which matches `consistent-code-style`.
      // see: https://github.com/DavidAnson/markdownlint/blob/v0.41.1/lib/md058.mjs#L41
      // see: https://github.com/DavidAnson/markdownlint/blob/v0.41.1/helpers/helpers.cjs#L142-L169
      name: 'Table: HTML comment directly below a table is not a blank line',
      code: `| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
<!-- comment -->
Text`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 20,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },

    // `table` - `above` and `below` options (mixed)
    {
      name: 'Table: Default options report both missing blank lines around a table',
      code: `Some text
| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
> Blockquote`,
      language: 'markdown/gfm',
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 20,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 20,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: 1 blank line around a table when 2 are required',
      code: `Paragraph

| a | b |
| - | - |

Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 2, below: 2 }],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', above: 2, s: 's' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', below: 2, s: 's' },
        },
      ],
    },
    {
      name: 'Table: An object without `above` requires one blank line above the table',
      code: `Paragraph
| a | b |
| - | - |

Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: An object without `below` requires one blank line below the table',
      code: `Paragraph

| a | b |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1 }],
      errors: [
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with list items directly around a table',
      code: `- Paragraph
- | a | b |
  | - | - |
- Paragraph`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 12,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with a table in a blockquote followed by a table outside the blockquote',
      code: `> Paragraph
> | a | b |
> | - | - |

Paragraph
| c | d |
| - | - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 12,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'above',
          line: 6,
          column: 1,
          endLine: 6,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 7,
          column: 1,
          endLine: 7,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: The table selector string reports both missing blank lines in a blockquote',
      code: `> Text
> | Header | Header |
> | ------ | ------ |
> | Cell   | Cell   |
Text`,
      language: 'markdown/gfm',
      options: ['table'],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 22,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 22,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `- List Item
  | Header | Header |
  | ------ | ------ |
  | Cell   | Cell   |
- List Item`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 3,
          endLine: 2,
          endColumn: 22,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 22,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: `markdownlint` example',
      code: `1. List Item
\x20\x20\x20| Header | Header |
\x20\x20\x20| ------ | ------ |
\x20\x20\x20| Cell   | Cell   |
1. List Item`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 4,
          endLine: 2,
          endColumn: 23,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 23,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with CRLF line endings',
      code: 'Paragraph\r\n| a | b |\r\n| - | - |\r\n# Heading\r\n',
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with a single column table',
      code: `Paragraph
| a |
| - |
# Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 6,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 6,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with blockquote in list',
      code: `- item
  > Paragraph
  > | a |
  > | - |
  > # Heading`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 3,
          column: 5,
          endLine: 3,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: with a table without leading and trailing pipes',
      code: `# Heading
a | b
-- | --
> Blockquote`,
      language: 'markdown/gfm',
      options: [{ selector: 'table', above: 1, below: 1 }],
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 6,
          data: { selector: 'table', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 3,
          column: 1,
          endLine: 3,
          endColumn: 8,
          data: { selector: 'table', below: 1, s: '' },
        },
      ],
    },

    // `table` - `checkAfterFrontmatter` option
    {
      name: 'Table: reports a table directly after YAML front matter when the check is enabled',
      code: `---
title: foo
---
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: {
        frontmatter: 'yaml',
      },
      options: [{ selector: 'table', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: reports a table directly after TOML front matter when the check is enabled',
      code: `+++
title = "Example"
+++
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: {
        frontmatter: 'toml',
      },
      options: [{ selector: 'table', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Table: reports a table directly after JSON front matter when the check is enabled',
      code: `---
{"title": "Example"}
---
| a | b |
| - | - |`,
      language: 'markdown/gfm',
      languageOptions: {
        frontmatter: 'json',
      },
      options: [{ selector: 'table', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 10,
          data: { selector: 'table', above: 1, s: '' },
        },
      ],
    },

    // `thematicBreak`
    {
      name: 'Thematic break: reports missing blank lines on both sides by default',
      code: `Introduction
***
Conclusion`,
      errors: [
        {
          messageId: 'above',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'thematicBreak', above: 1, s: '' },
        },
        {
          messageId: 'below',
          line: 2,
          column: 1,
          endLine: 2,
          endColumn: 4,
          data: { selector: 'thematicBreak', below: 1, s: '' },
        },
      ],
    },

    // `thematicBreak` - `checkAfterFrontmatter` option
    {
      name: 'Thematic break: reports a thematic break directly after YAML front matter when the check is enabled',
      code: `---
title: Example
---
***`,
      languageOptions: { frontmatter: 'yaml' },
      options: [{ selector: 'thematicBreak', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { selector: 'thematicBreak', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Thematic break: reports a thematic break directly after TOML front matter when the check is enabled',
      code: `+++
title = "Example"
+++
***`,
      languageOptions: { frontmatter: 'toml' },
      options: [{ selector: 'thematicBreak', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { selector: 'thematicBreak', above: 1, s: '' },
        },
      ],
    },
    {
      name: 'Thematic break: reports a thematic break directly after JSON front matter when the check is enabled',
      code: `---
{"title": "Example"}
---
***`,
      languageOptions: { frontmatter: 'json' },
      options: [{ selector: 'thematicBreak', checkAfterFrontmatter: true }],
      errors: [
        {
          messageId: 'above',
          line: 4,
          column: 1,
          endLine: 4,
          endColumn: 4,
          data: { selector: 'thematicBreak', above: 1, s: '' },
        },
      ],
    },
  ],
});
