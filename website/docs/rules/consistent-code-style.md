<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule enforces a single, consistent style for code blocks in Markdown files. Consistent formatting makes it easier to understand a document, and mixing different code block styles can reduce readability.

A code block is defined as either an indented code block (4 spaces or 1 tab), a fenced code block with backticks (`` ``` ``), or a fenced code block with tildes (`~~~`). While Markdown allows any of these styles, this rule ensures that only one is used throughout the document.

## Examples

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

````md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

    code block 1

```
code block 2
```

~~~
code block 3
~~~
````

````md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

```
code block 1
```

    code block 2

~~~
code block 3
~~~
````

````md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

~~~
code block 1
~~~

    code block 2

```
code block 3
```
````

#### With `{ style: 'indent' }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'indent' }] -->

```
code block 1
```

~~~
code block 2
~~~
````

#### With `{ style: 'fence-backtick' }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'fence-backtick' }] -->

    code block 1

~~~
code block 2
~~~
````

#### With `{ style: 'fence-tilde' }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'fence-tilde' }] -->

    code block 1

```
code block 2
```
````

#### With `{ blankLineAbove: 1 }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { blankLineAbove: 1 }] -->

Paragraph
```js
console.log('missing blank line above');
```
````

#### With `{ blankLineBelow: 1 }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { blankLineBelow: 1 }] -->

```js
console.log('missing blank line below');
```
Paragraph
````

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

    code block 1

---

    code block 2
```

````md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

```
code block 1
```

```
code block 2
```
````

````md eslint-check
<!-- eslint md/consistent-code-style: 'error' -->

~~~
code block 1
~~~

~~~
code block 2
~~~
````

#### With `{ style: 'indent' }` Option

```md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'indent' }] -->

    code block 1
```

#### With `{ style: 'fence-backtick' }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'fence-backtick' }] -->

```
code block 1
```
````

#### With `{ style: 'fence-tilde' }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { style: 'fence-tilde' }] -->

~~~
code block 1
~~~
````

#### With `{ blankLineAbove: 1 }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { blankLineAbove: 1 }] -->

Paragraph

```js
console.log('blank line above');
```
````

#### With `{ blankLineBelow: 1 }` Option

````md eslint-check
<!-- eslint md/consistent-code-style: ['error', { blankLineBelow: 1 }] -->

```js
console.log('blank line below');
```

Paragraph
````

## Options

```js
'md/consistent-code-style': ['error', {
  style: 'consistent',
  blankLineAbove: false,
  blankLineBelow: false,
}]
```

### `style`

> Type: `'consistent' | 'indent' | 'fence-backtick' | 'fence-tilde'` / Default: `'consistent'`

When `style` is set to `'consistent'`, the rule enforces that all code blocks in the document use the same style as the first one encountered.

You can also specify a particular style by setting style to `'indent'`, `'fence-backtick'`, or `'fence-tilde'`, which will enforce that all code blocks use the specified style.

### `blankLineAbove`

> **Deprecated.** Use `{ selector: 'code', above: 1, below: false }` in [`md/require-blank-line-around`](require-blank-line-around.md#options) to require one blank line above each fenced code block. This option will be removed in either the v0.35.0 or v1.0.0 release.

> Type: `number | false` / Default: `false`

Require a specific number of blank lines above each fenced code block.

Set this option to `false` to disable the blank line check above fenced code blocks. Set it to a positive integer to require that many blank lines before every fenced code block.

::: warning This option does not apply to indented code blocks

For compatibility with `markdownlint`'s [`MD031` - Fenced code blocks should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md031.md#md031---fenced-code-blocks-should-be-surrounded-by-blank-lines), this option applies only to fenced code blocks.

:::

### `blankLineBelow`

> **Deprecated.** Use `{ selector: 'code', above: false, below: 1 }` in [`md/require-blank-line-around`](require-blank-line-around.md#options) to require one blank line below each fenced code block. This option will be removed in either the v0.35.0 or v1.0.0 release.

> Type: `number | false` / Default: `false`

Require a specific number of blank lines below each fenced code block.

Set this option to `false` to disable the blank line check below fenced code blocks. Set it to a positive integer to require that many blank lines after every fenced code block.

::: warning This option does not apply to indented code blocks

For compatibility with `markdownlint`'s [`MD031` - Fenced code blocks should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md031.md#md031---fenced-code-blocks-should-be-surrounded-by-blank-lines), this option applies only to fenced code blocks.

:::

## Fix

This rule switches between backtick and tilde fences or replaces indentation with fences to match the configured style when possible.

## Suggestion

This rule can suggest replacing fences with indentation, which removes the language identifier and metadata.

## Prior Art

- [`MD031` - Fenced code blocks should be surrounded by blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md031.md#md031---fenced-code-blocks-should-be-surrounded-by-blank-lines)
- [`MD046` - Code block style](https://github.com/DavidAnson/markdownlint/blob/main/doc/md046.md#md046---code-block-style)
- [`MD048` - Code fence style](https://github.com/DavidAnson/markdownlint/blob/main/doc/md048.md#md048---code-fence-style)
- [`remark-lint-code-block-style`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-code-block-style#remark-lint-code-block-style)
- [`remark-lint-fenced-code-marker`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-marker#remark-lint-fenced-code-marker)
