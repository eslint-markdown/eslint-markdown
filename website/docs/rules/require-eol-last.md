<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule requires or disallows a final newline in non-empty Markdown files. Empty files are always valid.

Trailing newlines in non-empty files are a common UNIX idiom. Benefits of trailing newlines include the ability to concatenate or append to files as well as output files to the terminal without interfering with shell prompts.

## Examples

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/require-eol-last: 'error' -->

Text
```

#### With `'never'` Option

The following example ends with a newline after `Text`.

```md eslint-check
<!-- eslint md/require-eol-last: ['error', 'never'] -->

Text

```

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

The following example ends with a newline after `Text`.

```md
<!-- eslint md/require-eol-last: 'error' -->

Text

```

#### With `'never'` Option

```md eslint-check
<!-- eslint md/require-eol-last: ['error', 'never'] -->

Text
```

## Options

```js
'md/require-eol-last': ['error',
  // First Option
  'always',
  // Second Option
  {
    newline: 'LF',
  }
]
```

### First Option

#### `'always'` | `'never'`

> Type: `'always' | 'never'` / Default: `'always'`

`'always'` requires at least one newline at the end of non-empty files. `'never'` disallows newlines at the end of files.

To limit consecutive blank lines, use [`no-consecutive-blank-line`](no-consecutive-blank-line.md) alongside this rule.

### Second Option

#### `newline`

> Type: `'CR' | 'LF' | 'CRLF'` / Default: [`settings.md.newline`](../get-started/configurations.md#settings-md-newline) or `'LF'`

This option selects the newline inserted by autofix in `'always'` mode. That mode accepts existing CR (`\r`), LF (`\n`), and CRLF (`\r\n`) endings regardless of this setting.

If you omit this option, autofix uses `context.settings.md.newline` if set, otherwise `'LF'`.

## Fix

In `'always'` mode, this rule adds a missing final newline. In `'never'` mode, it removes all consecutive newlines at the end of the file.

## Prior Art

- [`MD047` - Files should end with a single newline character](https://github.com/DavidAnson/markdownlint/blob/main/doc/md047.md#md047---files-should-end-with-a-single-newline-character)
- [`remark-lint-final-newline`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-final-newline#remark-lint-final-newline)
- [`eol-last`](https://eslint.org/docs/latest/rules/eol-last)
- [`@stylistic/eol-last`](https://eslint.style/rules/eol-last#eol-last)
