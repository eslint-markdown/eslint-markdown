/**
 * @fileoverview Rule to enforce unordered list indentation.
 * @see https://github.com/DavidAnson/markdownlint/blob/main/doc/md007.md
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { Blockquote, FootnoteDefinition, List, ListItem, Root } from 'mdast';
import { URL_RULE_DOCS } from '../core/constants.js';
import type { RuleModule } from '../core/types.js';

// --------------------------------------------------------------------------------
// Typedef
// --------------------------------------------------------------------------------

/**
 * Options for the `unordered-list-indent` rule.
 */
type RuleOptions = [
  {
    /**
     * Number of spaces for each nested level of an unordered list.
     * @default 2
     */
    indent: number;
    /**
     * Whether to indent the first level of an unordered list.
     * @default false
     */
    startIndented: boolean;
    /**
     * Number of spaces for the first level of an unordered list when `startIndented` is enabled.
     * @default 2
     */
    startIndent: number;
  },
];
type MessageIds = 'indent';

// --------------------------------------------------------------------------------
// Helper
// --------------------------------------------------------------------------------

/**
 * Container prefixes that can appear before an unordered list marker on its line.
 */
type ContainerFrame =
  | { type: 'blockquote' }
  | {
      type: 'footnoteDefinition';
      startLine: number;
      /**
       * Indentation required on continuation lines, or `null` when it cannot be determined safely.
       */
      continuationIndent: number | null;
    };

/**
 * Traversal stack frame for containers that affect list nesting or source prefixes.
 */
type Frame =
  | ContainerFrame
  | { type: 'list'; ordered: boolean }
  | { type: 'listItem'; info: ListItemInfo | null };

interface ListItemInfo {
  node: ListItem;
  line: number;
  endLine: number;
  markerOffset: number;
  indentStartOffset: number;
  /**
   * Visual width of the leading indentation relative to the container content.
   */
  actualIndent: number;
  expectedIndent: number;
  /**
   * Visual width of the whitespace between the marker and the first content character.
   */
  paddingWidth: number;
  paddingHasTab: boolean;
  hasTabInIndent: boolean;
  /**
   * Content indentation before the fix.
   */
  oldContentIndent: number;
  /**
   * Content indentation after the fix.
   */
  newContentIndent: number;
  depth: number;
  parentItem: ListItemInfo | null;
  childItems: ListItemInfo[];
  previousSibling: ListItemInfo | null;
  /**
   * Whether this item directly follows an untracked list item (either in a preceding list
   * or earlier in the same list).
   */
  hasPreviousUntrackedItem: boolean;
  /**
   * Content indentation of the preceding untracked list item, or `null` when it cannot be measured.
   */
  previousUntrackedContentIndent: number | null;
  containers: ContainerFrame[];
  fixable: boolean;
}

/**
 * Line with tabs expanded to spaces using tab stops of 4 columns.
 */
interface ExpandedLine {
  text: string;
  /**
   * Original character index that produced each expanded character.
   */
  origins: number[];
}

/**
 * Information about the indentation of a line relative to its container prefixes.
 */
interface LineIndentInfo {
  /**
   * Original character index where the indentation after container prefixes starts.
   */
  prefixCharIndex: number;
  /**
   * Visual width of the container prefixes.
   */
  prefixVisualWidth: number;
  /**
   * Whether a tab spans the boundary between the container prefixes and the indentation.
   */
  splitTab: boolean;
  /**
   * Whether a consumed blockquote prefix is immediately followed by a tab.
   */
  hasBlockquoteTab: boolean;
  /**
   * Original character index of the first non-whitespace character after the prefixes.
   */
  nonWhitespaceIndex: number;
  /**
   * Visual indentation width relative to the container content.
   */
  indentWidth: number;
  isBlank: boolean;
}

const blockquotePrefixRegex = /^ *> ?/u;
const footnoteDefinitionPrefixRegex = /^ *\[\^[^\]]+\]: ?/u;
const leadingWhitespaceRegex = /^[ \t]*/u;
const whitespaceOnlyRegex = /^[ \t]*$/u;
const listMarkerRegex = /^(?:\d{1,9}[.)]|[*+-])/u;
const openingFenceRegex = /^(?:`{3,}|~{3,})/u;

interface AstNodeLike {
  type: string;
  position?: {
    start: { line: number };
    end: { line: number };
  };
  children?: readonly AstNodeLike[];
}

/**
 * Checks whether a block contains a multiline inline node whose value depends on
 * leading whitespace on continuation lines.
 * @param node Block or inline AST node to inspect.
 * @returns `true` when changing indentation could alter an inline value.
 */
function hasMultilineWhitespaceSensitiveInline(node: AstNodeLike): boolean {
  if (
    node.type === 'inlineCode' ||
    node.type === 'html' ||
    node.type === 'link' ||
    node.type === 'image' ||
    node.type === 'imageReference'
  ) {
    if (!node.position || node.position.start.line !== node.position.end.line) {
      return true;
    }
  }

  if (!node.children) return false;

  return node.children.some(child => hasMultilineWhitespaceSensitiveInline(child));
}

/**
 * Checks whether a frame is an enclosing container that contributes a line prefix.
 * @param frame Traversal stack frame.
 * @returns `true` when the frame is a container frame.
 */
function isContainerFrame(frame: Frame): frame is ContainerFrame {
  return frame.type === 'blockquote' || frame.type === 'footnoteDefinition';
}

/**
 * Expands tabs to spaces with tab stops of 4 columns and records their origins.
 * @param line Line text.
 * @returns The expanded line.
 */
function expandTabs(line: string): ExpandedLine {
  let text = '';
  const origins: number[] = [];
  let width = 0;

  for (let i = 0; i < line.length; i++) {
    if (line[i] === '\t') {
      const spaces = 4 - (width % 4);

      for (let k = 0; k < spaces; k++) {
        text += ' ';
        origins.push(i);
      }

      width += spaces;
    } else {
      text += line[i];
      origins.push(i);
      width += 1;
    }
  }

  return { text, origins };
}

/**
 * Counts expanded characters produced before an original character index.
 * @param expanded Expanded line.
 * @param charIndex Original character index.
 * @returns Visual width up to `charIndex`.
 */
function getVirtualWidthAt(expanded: ExpandedLine, charIndex: number): number {
  let index = 0;

  while (index < expanded.origins.length && expanded.origins[index] < charIndex) {
    index++;
  }

  return index;
}

/**
 * Computes the visual width of spaces and tabs, with tab stops of 4 columns.
 * @param text Text consisting of spaces and tabs.
 * @param startWidth Column width before `text`.
 * @returns Visual width of `text`.
 */
function getIndentWidth(text: string, startWidth = 0): number {
  let width = startWidth;

  for (const char of text) {
    width += char === '\t' ? 4 - (width % 4) : 1;
  }

  return width - startWidth;
}

/**
 * Resolves the whitespace after a list marker and its CommonMark padding width.
 * @param afterMarker Text following the marker on its line.
 * @param startWidth Visual column width where the whitespace after the marker starts.
 * @returns Padding text, whether content follows it, and its visual width.
 */
function getMarkerPadding(
  afterMarker: string,
  startWidth: number,
): { padding: string; hasContent: boolean; width: number } {
  const padding = leadingWhitespaceRegex.exec(afterMarker)![0];
  const hasContent = padding.length < afterMarker.length;
  const rawWidth = getIndentWidth(padding, startWidth);
  const width = padding.length === 0 || !hasContent || rawWidth > 4 ? 1 : rawWidth;

  return { padding, hasContent, width };
}

/**
 * Checks whether text is a closing code fence for the given opening fence.
 * @param text Text starting at the first non-whitespace character of a line.
 * @param openingFence Opening fence sequence.
 * @returns `true` when the text closes the fence.
 */
function isClosingFenceText(text: string, openingFence: string): boolean {
  const fenceChar = openingFence[0];
  let fenceLength = 0;

  while (text[fenceLength] === fenceChar) {
    fenceLength++;
  }

  return (
    fenceLength >= openingFence.length &&
    whitespaceOnlyRegex.test(text.slice(fenceLength))
  );
}

/**
 * Consumes the prefixes of enclosing containers from the beginning of an expanded line.
 * @param text Expanded line text.
 * @param lineNumber 1-based line number.
 * @param containers Enclosing containers from outermost to innermost.
 * @returns Visual width of the consumed prefixes, or `null` if they do not match.
 */
function consumeContainerPrefixes(
  text: string,
  lineNumber: number,
  containers: ContainerFrame[],
): number | null {
  let index = 0;

  for (const container of containers) {
    if (container.type === 'blockquote') {
      const match = blockquotePrefixRegex.exec(text.slice(index));

      if (!match) return null;

      index += match[0].length;
    } else if (lineNumber === container.startLine) {
      const match = footnoteDefinitionPrefixRegex.exec(text.slice(index));

      if (!match) return null;

      index += match[0].length;
    } else {
      // Footnote definition continuation lines are indented by four columns
      // relative to the content indentation of the enclosing block container.
      const requiredWidth = container.continuationIndent;

      if (requiredWidth === null) return null;

      let width = 0;

      while (index < text.length && width < requiredWidth && text[index] === ' ') {
        width += 1;
        index++;
      }

      if (width < requiredWidth) return null;
    }
  }

  return index;
}

// --------------------------------------------------------------------------------
// Rule Definition
// --------------------------------------------------------------------------------

export default {
  meta: {
    type: 'layout',

    languages: ['markdown/commonmark', 'markdown/gfm'],

    docs: {
      description: 'Enforce unordered list indentation',
      dialects: ['CommonMark', 'GFM'],
      url: URL_RULE_DOCS('unordered-list-indent'),
      recommended: false,
      stylistic: true,
    },

    fixable: 'whitespace',

    schema: [
      {
        type: 'object',
        properties: {
          indent: {
            type: 'integer',
            minimum: 1,
          },
          startIndented: {
            type: 'boolean',
          },
          startIndent: {
            type: 'integer',
            minimum: 1,
          },
        },
        additionalProperties: false,
      },
    ],

    defaultOptions: [
      {
        indent: 2,
        startIndented: false,
        startIndent: 2,
      },
    ],

    messages: {
      indent:
        'Unordered list indentation should be {{ expected }} space(s), but found {{ actual }}.',
    },
  },

  create(context) {
    const { sourceCode } = context;
    const [{ indent, startIndented, startIndent }] = context.options;
    const { lines } = sourceCode;

    const stack: Frame[] = [];
    const items: ListItemInfo[] = [];
    const itemByNode = new WeakMap<ListItem, ListItemInfo>();
    const itemByMarkerOffset = new Map<number, ListItemInfo>();
    const previousBlockByList = new WeakMap<List, { type: string }>();
    const expandedLineCache = new Map<number, ExpandedLine>();

    /**
     * @param lineNumber 1-based line number.
     * @returns The expanded line, cached per line.
     */
    function getExpandedLine(lineNumber: number): ExpandedLine {
      let expandedLine = expandedLineCache.get(lineNumber);

      if (!expandedLine) {
        expandedLine = expandTabs(lines[lineNumber - 1]);
        expandedLineCache.set(lineNumber, expandedLine);
      }

      return expandedLine;
    }

    /**
     * Resolves container prefixes and indentation of a line.
     * @param lineNumber 1-based line number.
     * @param containers Enclosing containers from outermost to innermost.
     * @returns Line indentation information, or `null` when the container prefixes do not match.
     */
    function getLineIndent(
      lineNumber: number,
      containers: ContainerFrame[],
    ): LineIndentInfo | null {
      const line = lines[lineNumber - 1];
      const expanded = getExpandedLine(lineNumber);
      const prefixVisualWidth = consumeContainerPrefixes(
        expanded.text,
        lineNumber,
        containers,
      );

      if (prefixVisualWidth === null) return null;

      let prefixCharIndex = 0;
      let splitTab = false;

      if (prefixVisualWidth > 0) {
        const lastOrigin = expanded.origins[prefixVisualWidth - 1];

        prefixCharIndex = lastOrigin + 1;
        splitTab =
          prefixVisualWidth < expanded.origins.length &&
          expanded.origins[prefixVisualWidth] === lastOrigin &&
          line[lastOrigin] === '\t';
      }

      const hasBlockquoteTab = line.slice(0, prefixCharIndex).includes('>\t');
      const rest = line.slice(prefixCharIndex);
      const leading = leadingWhitespaceRegex.exec(rest)![0];
      const nonWhitespaceIndex = prefixCharIndex + leading.length;

      if (nonWhitespaceIndex >= line.length) {
        return {
          prefixCharIndex,
          prefixVisualWidth,
          splitTab,
          hasBlockquoteTab,
          nonWhitespaceIndex,
          indentWidth: 0,
          isBlank: true,
        };
      }

      const nonWhitespaceVisualWidth = getVirtualWidthAt(expanded, nonWhitespaceIndex);

      if (nonWhitespaceVisualWidth < prefixVisualWidth) return null;

      return {
        prefixCharIndex,
        prefixVisualWidth,
        splitTab,
        hasBlockquoteTab,
        nonWhitespaceIndex,
        indentWidth: nonWhitespaceVisualWidth - prefixVisualWidth,
        isBlank: false,
      };
    }

    /**
     * @param node List item node.
     * @param depth Unordered list nesting depth of the owning list.
     * @param parentItem Enclosing list item that owns the direct parent list.
     * @param previousSibling Previous list item in the same list.
     * @param containers Enclosing containers from outermost to innermost.
     * @returns Collected item information, or `null` when the line cannot be analyzed safely.
     */
    function createItemInfo(
      node: ListItem,
      depth: number,
      parentItem: ListItemInfo | null,
      previousSibling: ListItemInfo | null,
      containers: ContainerFrame[],
    ): ListItemInfo | null {
      const [markerOffset] = sourceCode.getRange(node);
      const { start, end } = sourceCode.getLoc(node);
      const line = lines[start.line - 1];
      const lineStartOffset = sourceCode.getIndexFromLoc({
        line: start.line,
        column: 1,
      });
      const markerIndex = markerOffset - lineStartOffset;
      const lineIndent = getLineIndent(start.line, containers);

      if (
        !lineIndent ||
        lineIndent.isBlank ||
        lineIndent.nonWhitespaceIndex !== markerIndex
      ) {
        return null;
      }

      const indentText = line.slice(lineIndent.prefixCharIndex, markerIndex);
      const hasTabInIndent = !lineIndent.splitTab && indentText.includes('\t');
      const actualIndent = lineIndent.indentWidth;
      const expectedIndent = (startIndented ? startIndent : 0) + depth * indent;
      const markerPadding = getMarkerPadding(
        line.slice(markerIndex + 1),
        lineIndent.prefixVisualWidth + actualIndent + 1,
      );
      const paddingWidth = markerPadding.width;
      const paddingHasTab =
        markerPadding.hasContent && markerPadding.padding.includes('\t');
      const violation = actualIndent !== expectedIndent || hasTabInIndent;

      return {
        node,
        line: start.line,
        endLine: end.line,
        markerOffset,
        indentStartOffset: lineStartOffset + lineIndent.prefixCharIndex,
        actualIndent,
        expectedIndent,
        paddingWidth,
        paddingHasTab,
        hasTabInIndent,
        oldContentIndent: actualIndent + 1 + paddingWidth,
        newContentIndent: expectedIndent + 1 + paddingWidth,
        depth,
        parentItem,
        childItems: [],
        previousSibling,
        hasPreviousUntrackedItem: false,
        previousUntrackedContentIndent: null,
        containers,
        fixable:
          violation &&
          !lineIndent.splitTab &&
          !lineIndent.hasBlockquoteTab &&
          !paddingHasTab,
      };
    }

    /**
     * Measures the content indentation of a list item that the rule does not track.
     * @param node List item node.
     * @param containers Enclosing containers from outermost to innermost.
     * @returns Content indentation width, or `null` when it cannot be measured safely.
     */
    function getListItemContentIndent(
      node: ListItem,
      containers: ContainerFrame[],
    ): number | null {
      const [markerOffset] = sourceCode.getRange(node);
      const { start } = sourceCode.getLoc(node);
      const line = lines[start.line - 1];
      const lineStartOffset = sourceCode.getIndexFromLoc({
        line: start.line,
        column: 1,
      });
      const markerIndex = markerOffset - lineStartOffset;
      const lineIndent = getLineIndent(start.line, containers);

      if (!lineIndent || lineIndent.isBlank) return null;

      const markerMatch = listMarkerRegex.exec(line.slice(markerIndex));

      if (!markerMatch) return null;

      let actualIndent: number;

      if (lineIndent.nonWhitespaceIndex === markerIndex) {
        actualIndent = lineIndent.indentWidth;
      } else {
        const markerVisualWidth = getVirtualWidthAt(
          getExpandedLine(start.line),
          markerIndex,
        );

        if (markerVisualWidth < lineIndent.prefixVisualWidth) return null;

        actualIndent = markerVisualWidth - lineIndent.prefixVisualWidth;
      }

      const marker = markerMatch[0];
      const markerPadding = getMarkerPadding(
        line.slice(markerIndex + marker.length),
        lineIndent.prefixVisualWidth + actualIndent + marker.length,
      );

      return actualIndent + marker.length + markerPadding.width;
    }

    /**
     * Records the block preceding each list among sibling container children.
     * @param children Child nodes of a block container.
     */
    function recordPreviousBlocks(children: readonly { type: string }[]): void {
      for (let index = 1; index < children.length; index++) {
        const child = children[index];

        if (child.type === 'list') {
          previousBlockByList.set(child as List, children[index - 1]);
        }
      }
    }

    return {
      root(node: Root) {
        recordPreviousBlocks(node.children);
      },

      blockquote(node: Blockquote) {
        recordPreviousBlocks(node.children);
        stack.push({ type: 'blockquote' });
      },

      'blockquote:exit'() {
        stack.pop();
      },

      footnoteDefinition(node: FootnoteDefinition) {
        recordPreviousBlocks(node.children);

        let continuationIndent: number | null = 4;

        for (let i = stack.length - 1; i >= 0; i--) {
          const frame = stack[i];

          if (frame.type === 'blockquote' || frame.type === 'footnoteDefinition') {
            break;
          } else if (frame.type === 'listItem') {
            // The content indentation of an ordered list item is not tracked.
            continuationIndent = frame.info ? 4 + frame.info.oldContentIndent : null;
            break;
          }
        }

        stack.push({
          type: 'footnoteDefinition',
          startLine: sourceCode.getLoc(node).start.line,
          continuationIndent,
        });
      },

      'footnoteDefinition:exit'() {
        stack.pop();
      },

      list(node: List) {
        const ordered = node.ordered === true;
        const containers = stack.filter(isContainerFrame);
        let depth = 0;
        let skipped = false;
        let parentItem: ListItemInfo | null = null;
        let hasDirectParentItem = false;

        // Walk up through the container stack. A blockquote or footnote definition starts a new
        // indentation context, and an ordered list makes the indentation of its descendants
        // dependent on its own markers, matching `markdownlint`'s MD007.
        for (let i = stack.length - 1; i >= 0; i--) {
          const frame = stack[i];

          if (frame.type === 'blockquote' || frame.type === 'footnoteDefinition') {
            break;
          } else if (frame.type === 'list') {
            if (frame.ordered) {
              skipped = true;
              break;
            }

            depth++;
          } else if (frame.type === 'listItem' && !hasDirectParentItem) {
            hasDirectParentItem = true;
            parentItem = frame.info;
          }
        }

        if (!ordered && !skipped) {
          let previousSibling: ListItemInfo | null = null;
          let hasPreviousUntrackedItem = false;
          let previousUntrackedContentIndent: number | null = null;
          const previousBlock = previousBlockByList.get(node);

          if (previousBlock?.type === 'list') {
            const previousListLastItem = (previousBlock as List).children.at(-1);

            if (previousListLastItem) {
              const trackedLastItem = itemByNode.get(previousListLastItem);

              if (trackedLastItem) {
                previousSibling = trackedLastItem;
              } else {
                hasPreviousUntrackedItem = true;
                previousUntrackedContentIndent = getListItemContentIndent(
                  previousListLastItem,
                  containers,
                );
              }
            }
          }

          for (const child of node.children) {
            const info = createItemInfo(
              child,
              depth,
              parentItem,
              previousSibling,
              containers,
            );

            if (!info) {
              previousSibling = null;
              hasPreviousUntrackedItem = true;
              previousUntrackedContentIndent = getListItemContentIndent(
                child,
                containers,
              );
              continue;
            }

            if (hasPreviousUntrackedItem) {
              info.hasPreviousUntrackedItem = true;
              info.previousUntrackedContentIndent = previousUntrackedContentIndent;
            }

            if (parentItem) parentItem.childItems.push(info);

            items.push(info);
            itemByNode.set(child, info);
            previousSibling = info;
            hasPreviousUntrackedItem = false;
            previousUntrackedContentIndent = null;
          }
        }

        stack.push({ type: 'list', ordered });
      },

      'list:exit'() {
        stack.pop();
      },

      listItem(node: ListItem) {
        recordPreviousBlocks(node.children);
        stack.push({ type: 'listItem', info: itemByNode.get(node) ?? null });
      },

      'listItem:exit'() {
        stack.pop();
      },

      'root:exit'() {
        if (items.length === 0) return;

        for (const item of items) {
          itemByMarkerOffset.set(item.markerOffset, item);
        }

        const isViolation = (item: ListItemInfo): boolean =>
          item.actualIndent !== item.expectedIndent || item.hasTabInIndent;
        const isFixCandidate = (item: ListItemInfo): boolean =>
          isViolation(item) && item.fixable;
        const indentHasTab = (line: string, lineIndent: LineIndentInfo): boolean =>
          lineIndent.splitTab ||
          lineIndent.hasBlockquoteTab ||
          line
            .slice(lineIndent.prefixCharIndex, lineIndent.nonWhitespaceIndex)
            .includes('\t');

        /**
         * Checks whether a following line would be absorbed into an item after its indentation
         * decreases, in both the current and fixed states of list markers on that line.
         * @param item Item being fixed.
         * @param lineNumber 1-based line number after the item.
         * @returns `'stop'` when later lines cannot be affected, `'absorbed'` when the line would be absorbed, or `'ok'` otherwise.
         */
        function checkFollowingLine(
          item: ListItemInfo,
          lineNumber: number,
        ): 'stop' | 'absorbed' | 'ok' {
          const line = lines[lineNumber - 1];

          if (whitespaceOnlyRegex.test(line)) return 'ok';

          const lineIndent = getLineIndent(lineNumber, item.containers);

          if (!lineIndent) return 'stop';
          if (lineIndent.isBlank) return 'ok';

          const indents = [lineIndent.indentWidth];
          const lineStartOffset = sourceCode.getIndexFromLoc({
            line: lineNumber,
            column: 1,
          });
          const otherItem = itemByMarkerOffset.get(
            lineStartOffset + lineIndent.nonWhitespaceIndex,
          );

          if (otherItem && isFixCandidate(otherItem)) {
            indents.push(otherItem.expectedIndent);
          }

          if (
            indents.some(
              width => width >= item.newContentIndent && width < item.oldContentIndent,
            )
          ) {
            return 'absorbed';
          }

          if (indents.every(width => width < item.newContentIndent)) {
            return 'stop';
          }

          return 'ok';
        }

        /**
         * Checks whether moving an item's marker preserves a code block's type and value.
         * @param item Item being fixed.
         * @param childStartLine 1-based first line of the code block.
         * @param childEndLine 1-based last line of the code block.
         * @returns `true` when the code block stays intact.
         */
        function preservesFencedCodeBlock(
          item: ListItemInfo,
          childStartLine: number,
          childEndLine: number,
        ): boolean {
          if (childStartLine === item.line) return false;

          const openLine = lines[childStartLine - 1];
          const openLineIndent = getLineIndent(childStartLine, item.containers);

          if (!openLineIndent || openLineIndent.isBlank) return false;

          const fenceMatch = openingFenceRegex.exec(
            openLine.slice(openLineIndent.nonWhitespaceIndex),
          );

          if (
            !fenceMatch ||
            openLineIndent.indentWidth < item.oldContentIndent ||
            openLineIndent.indentWidth > item.oldContentIndent + 3
          ) {
            return false;
          }

          if (
            indentHasTab(openLine, openLineIndent) ||
            openLineIndent.indentWidth < item.newContentIndent ||
            openLineIndent.indentWidth > item.newContentIndent + 3
          ) {
            return false;
          }

          const openingFence = fenceMatch[0];
          let hasClosingFence = false;

          if (childEndLine > childStartLine) {
            const endLine = lines[childEndLine - 1];
            const endLineIndent = getLineIndent(childEndLine, item.containers);

            if (
              endLineIndent &&
              endLineIndent.indentWidth >= item.oldContentIndent &&
              endLineIndent.indentWidth <= item.oldContentIndent + 3
            ) {
              hasClosingFence = isClosingFenceText(
                endLine.slice(endLineIndent.nonWhitespaceIndex),
                openingFence,
              );

              if (
                hasClosingFence &&
                (indentHasTab(endLine, endLineIndent) ||
                  endLineIndent.indentWidth < item.newContentIndent ||
                  endLineIndent.indentWidth > item.newContentIndent + 3)
              ) {
                return false;
              }
            }
          }

          const contentEndLine = hasClosingFence ? childEndLine - 1 : childEndLine;

          for (
            let lineNumber = childStartLine + 1;
            lineNumber <= contentEndLine;
            lineNumber++
          ) {
            const line = lines[lineNumber - 1];

            if (whitespaceOnlyRegex.test(line)) {
              if (line.includes('\t')) return false;

              continue;
            }

            const lineIndent = getLineIndent(lineNumber, item.containers);

            if (!lineIndent) return false;
            if (lineIndent.isBlank) {
              if (
                line
                  .slice(lineIndent.prefixCharIndex, lineIndent.nonWhitespaceIndex)
                  .includes('\t')
              ) {
                return false;
              }

              continue;
            }

            if (
              indentHasTab(line, lineIndent) ||
              lineIndent.indentWidth < item.newContentIndent
            ) {
              return false;
            }

            if (
              item.newContentIndent > item.oldContentIndent &&
              lineIndent.indentWidth >= item.oldContentIndent + 4 &&
              lineIndent.indentWidth <= item.newContentIndent + 3 &&
              isClosingFenceText(line.slice(lineIndent.nonWhitespaceIndex), openingFence)
            ) {
              return false;
            }
          }

          return true;
        }

        /**
         * Checks whether moving an item's marker preserves the types and values of its blocks.
         * @param item Item being fixed.
         * @returns `true` when the item's existing content stays intact.
         */
        function preservesItemContent(item: ListItemInfo): boolean {
          for (const child of item.node.children) {
            if (!child.position) return false;

            const childStartLine = child.position.start.line;
            const childEndLine = child.position.end.line;

            if (
              child.type === 'list' &&
              child.children.every(listChild => itemByNode.has(listChild))
            ) {
              const requiredIndent = Math.max(
                item.oldContentIndent,
                item.newContentIndent,
              );

              for (
                let lineNumber = childStartLine;
                lineNumber <= childEndLine;
                lineNumber++
              ) {
                const line = lines[lineNumber - 1];

                if (whitespaceOnlyRegex.test(line)) continue;

                const lineIndent = getLineIndent(lineNumber, item.containers);

                if (!lineIndent) return false;
                if (lineIndent.isBlank) continue;

                const lineStartOffset = sourceCode.getIndexFromLoc({
                  line: lineNumber,
                  column: 1,
                });
                const isTrackedMarkerLine = itemByMarkerOffset.has(
                  lineStartOffset + lineIndent.nonWhitespaceIndex,
                );

                if (!isTrackedMarkerLine && lineIndent.indentWidth < requiredIndent) {
                  return false;
                }
              }

              continue;
            }

            if (
              childStartLine === item.line &&
              childEndLine === item.line &&
              (child.type === 'paragraph' ||
                child.type === 'heading' ||
                child.type === 'thematicBreak' ||
                child.type === 'html' ||
                child.type === 'definition')
            ) {
              continue;
            }

            if (child.type === 'paragraph') {
              if (
                childEndLine > childStartLine &&
                hasMultilineWhitespaceSensitiveInline(child as AstNodeLike)
              ) {
                return false;
              }

              for (
                let lineNumber = childStartLine;
                lineNumber <= childEndLine;
                lineNumber++
              ) {
                if (
                  lineNumber === item.line ||
                  whitespaceOnlyRegex.test(lines[lineNumber - 1])
                ) {
                  continue;
                }

                const lineIndent = getLineIndent(lineNumber, item.containers);

                if (!lineIndent) return false;
                if (lineIndent.isBlank) continue;

                const width = lineIndent.indentWidth;

                if (lineNumber === childStartLine) {
                  if (
                    width < item.newContentIndent ||
                    width > item.newContentIndent + 3
                  ) {
                    return false;
                  }
                } else if (
                  width < item.oldContentIndent ||
                  (item.newContentIndent > item.oldContentIndent &&
                    (width < item.newContentIndent ||
                      (width >= item.oldContentIndent + 4 &&
                        width <= item.newContentIndent + 3)))
                ) {
                  return false;
                }
              }

              continue;
            }

            if (child.type === 'code') {
              if (!preservesFencedCodeBlock(item, childStartLine, childEndLine)) {
                return false;
              }

              continue;
            }

            if (child.type === 'thematicBreak') {
              if (childStartLine !== childEndLine) return false;

              const lineIndent = getLineIndent(childStartLine, item.containers);

              if (
                !lineIndent ||
                lineIndent.isBlank ||
                lineIndent.indentWidth < item.newContentIndent ||
                lineIndent.indentWidth > item.newContentIndent + 3
              ) {
                return false;
              }

              continue;
            }

            if (child.type === 'heading') {
              if (
                childEndLine > childStartLine &&
                hasMultilineWhitespaceSensitiveInline(child as AstNodeLike)
              ) {
                return false;
              }

              for (
                let lineNumber = childStartLine;
                lineNumber <= childEndLine;
                lineNumber++
              ) {
                if (
                  lineNumber === item.line ||
                  whitespaceOnlyRegex.test(lines[lineNumber - 1])
                ) {
                  continue;
                }

                const lineIndent = getLineIndent(lineNumber, item.containers);

                if (!lineIndent) return false;
                if (lineIndent.isBlank) continue;

                const width = lineIndent.indentWidth;

                if (
                  width < item.oldContentIndent ||
                  width < item.newContentIndent ||
                  width > item.newContentIndent + 3 ||
                  (lineNumber > childStartLine &&
                    item.newContentIndent > item.oldContentIndent &&
                    width >= item.oldContentIndent + 4 &&
                    width <= item.newContentIndent + 3)
                ) {
                  return false;
                }
              }

              continue;
            }

            return false;
          }

          return true;
        }

        /**
         * Checks whether replacing the item's indentation keeps the list structure intact
         * regardless of whether related items also apply their fixes.
         * @param item Item being fixed.
         * @returns `true` when the fix is safe.
         */
        function isSafeFix(item: ListItemInfo): boolean {
          if (item.depth === 0) {
            // Four or more spaces would turn the marker into an indented code block.
            if (item.expectedIndent > 3) return false;
          } else {
            if (!item.parentItem) return false;

            const parent = item.parentItem;

            // A nested marker must stay within three spaces of its parent's content indentation,
            // both before and after the parent's own fix is applied.
            if (
              item.expectedIndent < parent.oldContentIndent ||
              item.expectedIndent > parent.oldContentIndent + 3
            ) {
              return false;
            }

            if (
              isFixCandidate(parent) &&
              (item.expectedIndent < parent.newContentIndent ||
                item.expectedIndent > parent.newContentIndent + 3)
            ) {
              return false;
            }
          }

          if (item.newContentIndent !== item.oldContentIndent) {
            for (const child of item.childItems) {
              if (
                child.actualIndent < item.newContentIndent ||
                child.actualIndent > item.newContentIndent + 3
              ) {
                return false;
              }

              if (
                isFixCandidate(child) &&
                (child.expectedIndent < item.newContentIndent ||
                  child.expectedIndent > item.newContentIndent + 3)
              ) {
                return false;
              }
            }

            if (!preservesItemContent(item)) return false;
          }

          // The item must not become a child of its previous sibling, whether or not that
          // sibling applies its own fix.
          if (item.previousSibling) {
            const previous = item.previousSibling;

            if (item.expectedIndent >= previous.oldContentIndent) return false;

            if (
              isFixCandidate(previous) &&
              item.expectedIndent >= previous.newContentIndent
            ) {
              return false;
            }
          }

          if (item.hasPreviousUntrackedItem) {
            if (item.previousUntrackedContentIndent === null) {
              if (item.expectedIndent > item.actualIndent) return false;
            } else if (item.expectedIndent >= item.previousUntrackedContentIndent) {
              return false;
            }
          }

          if (item.newContentIndent < item.oldContentIndent) {
            for (
              let lineNumber = item.endLine + 1;
              lineNumber <= lines.length;
              lineNumber++
            ) {
              const result = checkFollowingLine(item, lineNumber);

              if (result === 'absorbed') return false;
              if (result === 'stop') break;
            }
          }

          return true;
        }

        // Failing a check for one item can make related items unsafe, so iterate until stable.
        // Checking in reverse order lets a parent fix stand when only a simultaneous child fix
        // would conflict with its new content indentation.
        let changed = true;

        while (changed) {
          changed = false;

          for (let index = items.length - 1; index >= 0; index--) {
            const item = items[index];

            if (isFixCandidate(item) && !isSafeFix(item)) {
              item.fixable = false;
              changed = true;
            }
          }
        }

        const violations = items
          .filter(isViolation)
          .sort((a, b) => a.markerOffset - b.markerOffset);

        for (const item of violations) {
          const { expectedIndent, actualIndent, indentStartOffset, markerOffset } = item;

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(indentStartOffset),
              end: sourceCode.getLocFromIndex(markerOffset + 1),
            },

            messageId: 'indent',

            data: {
              expected: expectedIndent,
              actual: actualIndent,
            },

            fix(fixer) {
              if (!item.fixable) return null;

              return fixer.replaceTextRange(
                [indentStartOffset, markerOffset],
                ' '.repeat(expectedIndent),
              );
            },
          });
        }
      },
    };
  },
} as const satisfies RuleModule<RuleOptions, MessageIds>;
