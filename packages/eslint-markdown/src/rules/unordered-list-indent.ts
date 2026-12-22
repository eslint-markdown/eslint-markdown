/**
 * @fileoverview Rule to enforce unordered list indentation.
 * @see https://github.com/DavidAnson/markdownlint/blob/main/doc/md007.md
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import type { FootnoteDefinition, List, ListItem } from 'mdast';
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
  previousSibling: ListItemInfo | null;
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
      const afterMarker = line.slice(markerIndex + 1);
      const paddingMatch = leadingWhitespaceRegex.exec(afterMarker)![0];
      const hasContentAfterMarker = paddingMatch.length < afterMarker.length;
      const paddingHasTab = hasContentAfterMarker && paddingMatch.includes('\t');
      const paddingWidth =
        paddingMatch.length === 0 || !hasContentAfterMarker || paddingMatch.length > 4
          ? 1
          : getIndentWidth(paddingMatch, lineIndent.prefixVisualWidth + actualIndent + 1);
      const violation = actualIndent !== expectedIndent || hasTabInIndent;

      return {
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
        previousSibling,
        containers,
        fixable:
          violation &&
          !lineIndent.splitTab &&
          !lineIndent.hasBlockquoteTab &&
          !paddingHasTab,
      };
    }

    return {
      blockquote() {
        stack.push({ type: 'blockquote' });
      },

      'blockquote:exit'() {
        stack.pop();
      },

      footnoteDefinition(node: FootnoteDefinition) {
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
          } else if (frame.type === 'listItem' && frame.info && !parentItem) {
            parentItem = frame.info;
          }
        }

        if (!ordered && !skipped) {
          let previousSibling: ListItemInfo | null = null;

          for (const child of node.children) {
            const info = createItemInfo(
              child,
              depth,
              parentItem,
              previousSibling,
              containers,
            );

            if (!info) continue;

            items.push(info);
            itemByNode.set(child, info);
            previousSibling = info;
          }
        }

        stack.push({ type: 'list', ordered });
      },

      'list:exit'() {
        stack.pop();
      },

      listItem(node: ListItem) {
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
        const getResultingIndentWidth = (item: ListItemInfo): number =>
          isFixCandidate(item) ? item.expectedIndent : item.actualIndent;
        const getResultingContentIndent = (item: ListItemInfo): number =>
          isFixCandidate(item) ? item.newContentIndent : item.oldContentIndent;

        /**
         * Resolves the effective indentation of a non-blank line, using the planned indentation
         * for list item markers.
         * @param lineNumber 1-based line number.
         * @param lineIndent Resolved line indentation.
         * @returns Effective indentation width.
         */
        function getEffectiveIndent(
          lineNumber: number,
          lineIndent: LineIndentInfo,
        ): number {
          const lineStartOffset = sourceCode.getIndexFromLoc({
            line: lineNumber,
            column: 1,
          });
          const otherItem = itemByMarkerOffset.get(
            lineStartOffset + lineIndent.nonWhitespaceIndex,
          );

          return otherItem ? getResultingIndentWidth(otherItem) : lineIndent.indentWidth;
        }

        /**
         * Checks whether a content line of an item keeps belonging to it after its indentation
         * increases.
         * @param item Item being fixed.
         * @param lineNumber 1-based line number within the item.
         * @returns `true` when the line stays inside the item.
         */
        function lineKeepsContent(item: ListItemInfo, lineNumber: number): boolean {
          const line = lines[lineNumber - 1];

          if (whitespaceOnlyRegex.test(line)) return true;

          const lineIndent = getLineIndent(lineNumber, item.containers);

          if (!lineIndent) return false;
          if (lineIndent.isBlank) return true;

          return getEffectiveIndent(lineNumber, lineIndent) >= item.newContentIndent;
        }

        /**
         * Checks whether a following line would be absorbed into an item after its indentation
         * decreases.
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

          const effectiveIndent = getEffectiveIndent(lineNumber, lineIndent);

          if (effectiveIndent < item.newContentIndent) {
            return 'stop';
          } else if (effectiveIndent < item.oldContentIndent) {
            return 'absorbed';
          } else {
            return 'ok';
          }
        }

        /**
         * Checks whether replacing the item's indentation keeps the list structure intact.
         * @param item Item being fixed.
         * @returns `true` when the fix is safe.
         */
        function isSafeFix(item: ListItemInfo): boolean {
          if (item.depth === 0) {
            // Four or more spaces would turn the marker into an indented code block.
            if (item.expectedIndent > 3) return false;
          } else {
            if (!item.parentItem) return false;

            const parentContentIndent = getResultingContentIndent(item.parentItem);

            // A nested marker must stay within three spaces of its parent's content indentation.
            if (
              item.expectedIndent < parentContentIndent ||
              item.expectedIndent > parentContentIndent + 3
            ) {
              return false;
            }
          }

          // The item must not become a child of its previous sibling.
          if (
            item.previousSibling &&
            item.expectedIndent >= getResultingContentIndent(item.previousSibling)
          ) {
            return false;
          }

          if (item.newContentIndent > item.oldContentIndent) {
            for (
              let lineNumber = item.line + 1;
              lineNumber <= item.endLine;
              lineNumber++
            ) {
              if (!lineKeepsContent(item, lineNumber)) return false;
            }
          } else if (item.newContentIndent < item.oldContentIndent) {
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
        let changed = true;

        while (changed) {
          changed = false;

          for (const item of items) {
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
