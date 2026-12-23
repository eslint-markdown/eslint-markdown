<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule enforces a configurable indentation width for unordered list items. Consistent indentation makes the nesting structure of a list easier to read and prevents Markdown parsers from interpreting nested items as separate blocks.

By default, top-level unordered list items start at column 1 and each nested level adds 2 spaces. The [`indent`](#indent) option changes the width of each nested level, and the [`startIndented`](#startindented) and [`startIndent`](#startindent) options indent the first level.

Nested unordered lists are only checked when all of their parent lists in the same indentation context are also unordered. An unordered list inside an ordered list is skipped because the width of ordered list markers determines its indentation. A blockquote or footnote definition starts a new indentation context, so indentation is measured after its prefix.

## Examples

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/unordered-list-indent: 'error' -->

* List item
   * Nested list item
```

#### With `{ indent: 4 }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { indent: 4 }] -->

* List item
  * Nested list item
```

#### With `{ startIndented: true }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { startIndented: true }] -->

* List item
  * Nested list item
```

#### With `{ startIndented: true, startIndent: 3 }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { startIndented: true, startIndent: 3 }] -->

* List item
   * Nested list item
```

#### In a Blockquote

```md eslint-check
<!-- eslint md/unordered-list-indent: 'error' -->

> * List item
>    * Nested list item
```

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/unordered-list-indent: 'error' -->

* List item
  * Nested list item
    * Third level list item
```

#### With `{ indent: 4 }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { indent: 4 }] -->

* List item
    * Nested list item
```

#### With `{ startIndented: true }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { startIndented: true }] -->

  * List item
    * Nested list item
```

#### With `{ startIndented: true, startIndent: 3 }` Option

```md eslint-check
<!-- eslint md/unordered-list-indent: ['error', { startIndented: true, startIndent: 3 }] -->

   * List item
     * Nested list item
```

#### Ordered Parent List

```md eslint-check
<!-- eslint md/unordered-list-indent: 'error' -->

1. Ordered list item
   * Unordered list item inside an ordered list
```

## Options

```js
'md/unordered-list-indent': ['error', {
  indent: 2,
  startIndented: false,
  startIndent: 2,
}]
```

### `indent`

> Type: `number` / Default: `2`

Number of spaces for each nested level of an unordered list. Must be an integer greater than or equal to `1`.

### `startIndented`

> Type: `boolean` / Default: `false`

When `true`, the first level of an unordered list is indented by [`startIndent`](#startindent) spaces.

### `startIndent`

> Type: `number` / Default: `2`

Number of spaces for the first level of an unordered list when `startIndented` is `true`. Must be an integer greater than or equal to `1`. This option is ignored when `startIndented` is `false`.

## Fix

This rule replaces the leading whitespace of a list item marker with the expected number of spaces when doing so keeps the list structure and the item's existing content intact. A fix is skipped when it would move an item into or out of its parent item, place a nested marker four or more spaces beyond its parent's content indentation, change the types or values of the item's blocks or multiline inline content (including paragraphs, headings, thematic breaks, multiline inline code, HTML, links/images, compact nested lists, and indented or fenced code blocks), absorb the item into a preceding list (including an ordered list or a list with a different marker), change the nesting of following content, indent a top-level marker by four or more spaces, or rewrite indentation next to a tab that directly follows a blockquote marker.

Each fix is also kept safe whether related items apply their fixes or keep their current indentation, so autofix may update a list over several passes and per-line disable comments cannot flatten its structure. Tabs are measured with a tab stop of 4 columns and are always reported, even when their visual width matches the expected indentation; autofix replaces them with spaces when safe.

## Prior Art

- [`MD007` - Unordered list indentation](https://github.com/DavidAnson/markdownlint/blob/main/doc/md007.md#md007---unordered-list-indentation)
