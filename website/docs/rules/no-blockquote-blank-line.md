<!-- eslint-disable-next-line markdown/no-html -->
<header v-html="$frontmatter.rule"></header>

## Rule Details

This rule disallows blank lines between consecutive blockquotes.

When two blockquote blocks are separated only by one or more blank lines, Markdown parsers may interpret them as either a single blockquote or two separate blockquotes. To make the intended structure unambiguous:

- Add a `>` marker on the blank line if the content belongs to one blockquote.
- Insert separating content, such as a paragraph or an HTML comment, if the blockquotes are meant to be separate.

This rule checks consecutive sibling blockquotes at the document root as well as inside nested blockquotes, list items, and GFM footnote definitions. It does not provide an autofix because it cannot determine whether the author intended to join or separate the blockquotes.

## Examples

### :x: Incorrect {#incorrect}

Examples of **incorrect** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> First paragraph.

> Second paragraph.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> > First nested paragraph.
>
> > Second nested paragraph.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

- List item

  > First blockquote.

  > Second blockquote.
```

### :white_check_mark: Correct {#correct}

Examples of **correct** code for this rule:

#### Default

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> First paragraph.
>
> Second paragraph.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> First blockquote.

<!-- Separate blockquotes -->

> Second blockquote.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> First blockquote.

Separating paragraph.

> Second blockquote.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

> > First nested paragraph.
> >
> > Second nested paragraph.
```

```md eslint-check
<!-- eslint md/no-blockquote-blank-line: 'error' -->

- List item

  > Blockquote inside a list item.

> Blockquote outside the list.
```

## Options

No options are available for this rule.

## When Not To Use It

You can disable this rule if you rely on a Markdown renderer with well-defined behavior for consecutive blockquotes separated by blank lines and do not want to add explicit separators.

## Prior Art

- [`MD028` - Blank line inside blockquote](https://github.com/DavidAnson/markdownlint/blob/main/doc/md028.md#md028---blank-line-inside-blockquote)
