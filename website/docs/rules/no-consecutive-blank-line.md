<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule disallows more than a configured number of consecutive blank lines in Markdown files. Except in a code block, blank lines serve no purpose and do not affect the rendering of content. Consistent blank line usage makes documents easier to scan and avoids accidental large gaps between sections, paragraphs, and list content.

For this rule, a blank line is a line that contains no characters, or contains only spaces and tabs. By default, the rule allows one consecutive blank line and ignores consecutive blank lines inside code blocks and math blocks when math parsing is enabled.

## Examples

<!-- eslint-disable md/no-consecutive-blank-line -->

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: 'error' -->

foo


bar
```

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: 'error' -->

> foo
>
>
> bar
```

#### With `{ max: 2 }` Option

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { max: 2 }] -->

foo



bar
```

#### With `{ skipCode: false }` Option

````md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipCode: false }] -->

```js
foo


bar
```
````

#### With `{ skipCode: ['js', 'ts'] }` Option

````md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipCode: ['js', 'ts'] }] -->

```md
foo


bar
```

```
foo


bar
```
````

#### With `{ skipMath: false }` Option

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipMath: false }] -->

$$
foo


bar
$$
```

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: 'error' -->

foo

bar
```

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: 'error' -->

> foo
>
> bar
```

````md eslint-check
<!-- eslint md/no-consecutive-blank-line: 'error' -->

```js
foo


bar
```
````

#### With `{ max: 2 }` Option

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { max: 2 }] -->

foo


bar
```

#### With `{ checkInBlockquote: false }` Option

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { checkInBlockquote: false }] -->

> foo
>
>
> bar
```

#### With `{ skipCode: true }` Option

````md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipCode: true }] -->

```md
foo


bar
```

```
foo


bar
```
````

#### With `{ skipCode: ['md', 'txt'] }` Option

````md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipCode: ['md', 'txt'] }] -->

```md
foo


bar
```

```txt
baz


qux
```
````

#### With `{ skipMath: true }` Option

```md eslint-check
<!-- eslint md/no-consecutive-blank-line: ['error', { skipMath: true }] -->

$$
foo


bar
$$
```

<!-- eslint-enable md/no-consecutive-blank-line -->

## Options

```js
'md/no-consecutive-blank-line': ['error', {
  max: 1,
  checkInBlockquote: true,
  skipCode: true,
  skipMath: true,
}]
```

### `max`

> Type: `number` / Default: `1`

Set the maximum number of consecutive blank lines to allow.

This value must be an integer greater than or equal to `1`.

### `checkInBlockquote`

> Type: `boolean` / Default: `true`

`false` allows consecutive blank lines in all blockquotes. The [`skipCode`](#skipcode) and [`skipMath`](#skipmath) options also apply inside blockquotes.

### `skipCode`

> Type: `boolean | string[]` / Default: `true`

`true` allows consecutive blank lines in all code blocks, while `string[]` allows consecutive blank lines only in code blocks for the specified languages.

### `skipMath`

> Type: `boolean` / Default: `true`

`true` allows consecutive blank lines in all math blocks.

::: tip NOTE
This option requires enabling math parsing with [`languageOptions: { math: true }`](https://github.com/eslint/markdown#enabling-math-latex-in-both-commonmark-and-gfm).
:::

## Fix

This rule fixes consecutive blank lines by removing blank lines beyond the configured `max` value.

## Further Reading

- [CommonMark Spec: Blank Line](https://spec.commonmark.org/0.31.2/#blank-line)

## Prior Art

- [`MD012` - Multiple consecutive blank lines](https://github.com/DavidAnson/markdownlint/blob/main/doc/md012.md#md012---multiple-consecutive-blank-lines)
- [`remark-lint-no-consecutive-blank-lines`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-consecutive-blank-lines#remark-lint-no-consecutive-blank-lines)
