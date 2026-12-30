<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule requires a configurable minimum number of blank lines above and below selected Markdown elements. You can configure each side independently.

An element at the beginning of a document does not need a blank line above it, and an element at the end does not need one below it.

## Examples

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/require-blank-line-around: 'error' -->

Try this geometry exercise.
## Rectangle area
Find the area of a rectangle from its length and width.

Start with these measurements.
- Length of 4 cm
- Width of 3 cm
> Use the same unit for both sides.

Multiply the length by the width.
$$
A = 4 \times 3
$$
The area is 12 cm².

Record the result in a table.
| Length | Width | Area   |
| ------ | ----- | ------ |
| 4 cm   | 3 cm  | 12 cm² |
> Each row represents one rectangle.

This completes the first calculation.
***
Repeat the exercise with a longer rectangle.
```

#### With `'code'` Selector

````md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'code'] -->

Paragraph
```js
console.log('missing blank line above');
```

```ts
console.log('missing blank line below');
```
Paragraph
````

#### With `'heading'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading'] -->

Overview
# Heading
Introduction
```

#### With `'list'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'list'] -->

Shopping list
- Apples
- Oranges
> Choose fresh fruit.
```

#### With `'math'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'math'] -->

The equation is
$$
x = y
$$
Both variables have the same value.
```

::: tip NOTE
The `'math'` selector requires enabling math parsing with [`languageOptions: { math: true }`](https://github.com/eslint/markdown#enabling-math-latex-in-both-commonmark-and-gfm).
:::

#### With `'table'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'table'] -->

Paragraph
| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
Text parsed as a table row
> Blockquote
```

#### With `'thematicBreak'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'thematicBreak'] -->

First paragraph.
***
Second paragraph.
```

#### With `{ selector: 'heading', above: false }` Option

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', { selector: 'heading', above: false }] -->

Introduction
## Setup
Installation steps
```

#### With `{ selector: 'table', below: false }` Option

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', { selector: 'table', below: false }] -->

Paragraph
| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
> Blockquote
```

#### With `'heading[depth=2]'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading[depth=2]'] -->

# Guide
Introduction
## Setup
Installation steps
```

#### With `'heading[depth>=3]'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading[depth>=3]'] -->

See the example below.
#### Example
This is a fourth-level heading.
```

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/require-blank-line-around: 'error' -->

Try this geometry exercise.

## Rectangle area

Find the area of a rectangle from its length and width.

Start with these measurements.

- Length of 4 cm
- Width of 3 cm

> Use the same unit for both sides.

Multiply the length by the width.

$$
A = 4 \times 3
$$

The area is 12 cm².

Record the result in a table.

| Length | Width | Area   |
| ------ | ----- | ------ |
| 4 cm   | 3 cm  | 12 cm² |

> Each row represents one rectangle.

This completes the first calculation.

***

Repeat the exercise with a longer rectangle.
```

#### With `'code'` Selector

````md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'code'] -->

Paragraph

```js
console.log('blank line above');
```

```ts
console.log('blank line below');
```

Paragraph
````

#### With `'heading'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading'] -->

Overview

# Heading

Introduction
```

#### With `'list'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'list'] -->

Shopping list

- Apples
- Oranges

> Choose fresh fruit.
```

#### With `'math'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'math'] -->

The equation is

$$
x = y
$$

Both variables have the same value.
```

::: tip NOTE
The `'math'` selector requires enabling math parsing with [`languageOptions: { math: true }`](https://github.com/eslint/markdown#enabling-math-latex-in-both-commonmark-and-gfm).
:::

#### With `'table'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'table'] -->

Paragraph

| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
Text parsed as a table row

> Blockquote
```

::: warning

Text directly below the table rows is parsed as a table row, so the blank line goes between that row and the blockquote.

:::

#### With `'thematicBreak'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'thematicBreak'] -->

First paragraph.

***

Second paragraph.
```

#### With `{ selector: 'heading', above: false }` Option

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', { selector: 'heading', above: false }] -->

Introduction
## Setup

Installation steps
```

#### With `{ selector: 'table', below: false }` Option

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', { selector: 'table', below: false }] -->

Paragraph

| Header | Header |
| ------ | ------ |
| Cell   | Cell   |
> Blockquote
```

#### With `'heading[depth=2]'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading[depth=2]'] -->

# Guide
Introduction

## Setup

Installation steps
```

#### With `'heading[depth>=3]'` Selector

```md eslint-check
<!-- eslint md/require-blank-line-around: ['error', 'heading[depth>=3]'] -->

See the example below.

#### Example

This is a fourth-level heading.
```

## Options

Like ESLint's [`no-restricted-syntax`](https://eslint.org/docs/latest/rules/no-restricted-syntax#options), this rule accepts a list drawn from a limited set of [AST selector](https://eslint.org/docs/latest/extend/selectors) strings. The default list is shown below:

```js
'md/require-blank-line-around': ['error', 'code', 'heading', 'list', 'math', 'table', 'thematicBreak']
```

::: details Supported selectors

`code`, `heading`, `list`, `math`, `table`, `thematicBreak`, `heading[depth=1]`, `heading[depth=2]`, `heading[depth=3]`, `heading[depth=4]`, `heading[depth=5]`, `heading[depth=6]`, `heading[depth<1]`, `heading[depth<2]`, `heading[depth<3]`, `heading[depth<4]`, `heading[depth<5]`, `heading[depth<6]`, `heading[depth<=1]`, `heading[depth<=2]`, `heading[depth<=3]`, `heading[depth<=4]`, `heading[depth<=5]`, `heading[depth<=6]`, `heading[depth>1]`, `heading[depth>2]`, `heading[depth>3]`, `heading[depth>4]`, `heading[depth>5]`, `heading[depth>6]`, `heading[depth>=1]`, `heading[depth>=2]`, `heading[depth>=3]`, `heading[depth>=4]`, `heading[depth>=5]`, `heading[depth>=6]`

:::

Selectors match Markdown AST nodes. For example, `'heading'` selects all headings, while `'heading[depth=2]'` selects only second-level headings. Use [ESLint Code Explorer](https://explorer.eslint.org) with Markdown selected to inspect node types and properties.

The `'code'` selector checks fenced code blocks and skips indented code blocks.

Alternatively, each option can be an object with:

- `selector` (required): The AST selector to check.
- `above` (optional): The minimum number of blank lines above the selected element (default `1`).
- `below` (optional): The minimum number of blank lines below the selected element (default `1`).
- `checkAfterFrontmatter` (optional): Whether to apply the `above` check after front matter (default `false`).

Blank line counts must be positive integers. Set either count to `false` to disable that check. String and object options can be mixed:

```js
'md/require-blank-line-around': ['error',
  'heading[depth=2]',
  {
    selector: 'table',
    above: 1,
    below: false,
    checkAfterFrontmatter: false,
  },
]
```

## When Not To Use It

You can disable this rule if your style guide does not require blank lines around Markdown elements.

## Prior Art

- [`MD022` - Headings should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md022.md#md022---headings-should-be-surrounded-by-blank-lines)
- [`MD031` - Fenced code blocks should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md031.md#md031---fenced-code-blocks-should-be-surrounded-by-blank-lines)
- [`MD032` - Lists should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md032.md#md032---lists-should-be-surrounded-by-blank-lines)
- [`MD058` - Tables should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md058.md#md058---tables-should-be-surrounded-by-blank-lines)
- [`remark-lint-no-missing-blank-lines`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-missing-blank-lines#remark-lint-no-missing-blank-lines)
