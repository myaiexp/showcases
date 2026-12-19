// Pure message maths: rich-inline items, bubble sizes, composer height, prefix-sum offsets
import { layout, prepare } from '@chenglou/pretext';
import { measureRichInlineStats, type PreparedRichInline, type RichInlineBox, type RichInlineItem } from '@chenglou/pretext/rich-inline';
import { EMOJI } from './emoji.ts';

/** chipPad: a chip's horizontal padding + border, both sides. emoji: the icon box's width. */
export type Fonts = { text: string; bold: string; chip: string; chipPad: number; emoji: number };

export type Token = { kind: 'text' | 'bold' | 'chip' | 'emoji'; text: string };

const SPLIT = /(\*\*[^*]+\*\*|@[A-Za-z]+|#[a-z][a-z-]*|:[a-z]+:)/g;

/** Splits a message into styled tokens; `:code:` outside EMOJI stays text. Adjacent text merges. */
export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  const add = (kind: Token['kind'], t: string): void => {
    const last = out[out.length - 1];
    if (kind === 'text' && last?.kind === 'text') last.text += t;
    else if (t) out.push({ kind, text: t });
  };
  for (const part of text.split(SPLIT)) {
    if (!part) continue;
    if (part.startsWith('**') && part.length > 4) add('bold', part.slice(2, -2));
    else if (part[0] === '@' || (part[0] === '#' && part.length > 1)) add('chip', part);
    else if (part[0] === ':' && part.slice(1, -1) in EMOJI) add('emoji', part.slice(1, -1));
    else add('text', part);
  }
  return out;
}

/** One rich-inline item per token, in the same order as `tokenize`. */
export function toItems(text: string, fonts: Fonts): Array<RichInlineItem | RichInlineBox> {
  return tokenize(text).map((t) => {
    if (t.kind === 'chip') return { text: t.text, font: fonts.chip, break: 'never', extraWidth: fonts.chipPad };
    if (t.kind === 'emoji') return { width: fonts.emoji };
    return { text: t.text, font: t.kind === 'bold' ? fonts.bold : fonts.text };
  });
}

/** Textarea height: the pre-wrap line count (one more after a trailing newline or when empty), capped. */
export function composerHeight(
  text: string,
  font: string,
  width: number,
  lineHeight: number,
  maxLines: number,
): { height: number; scroll: boolean } {
  let lines = layout(prepare(text, font, { whiteSpace: 'pre-wrap' }), width, lineHeight).lineCount;
  if (text === '' || text.endsWith('\n')) lines += 1;
  return { height: Math.min(lines, maxLines) * lineHeight, scroll: lines > maxLines };
}

/** A shrink-wrapped bubble: the widest line (capped at maxWidth) plus padding, and its height. */
export function bubbleSize(
  prepared: PreparedRichInline,
  maxWidth: number,
  lineHeight: number,
  pad: { x: number; y: number },
): { width: number; height: number; lines: number } {
  const { lineCount, maxLineWidth } = measureRichInlineStats(prepared, maxWidth);
  return {
    width: Math.min(Math.ceil(maxLineWidth), maxWidth) + 2 * pad.x,
    height: lineCount * lineHeight + 2 * pad.y,
    lines: lineCount,
  };
}

/** Heights and their prefix sums. Edits invalidate sums from an index; they rebuild lazily on read. */
export class Offsets {
  private hs: number[] = [];
  private tops: number[] = [0];
  /** tops[0..built-1] are valid. */
  private built = 1;

  get count(): number {
    return this.hs.length;
  }
  get total(): number {
    return this.top(this.hs.length);
  }
  height(i: number): number {
    return this.hs[i]!;
  }
  push(h: number): void {
    this.hs.push(h);
  }
  /** Adds heights in front: every later top moves down by their sum. */
  prepend(hs: number[]): void {
    this.hs = hs.concat(this.hs);
    this.built = 1;
  }
  set(i: number, h: number): void {
    this.hs[i] = h;
    this.built = Math.min(this.built, i + 1);
  }
  clear(): void {
    this.hs = [];
    this.built = 1;
  }
  /** The y where message i starts (i === count gives the total). */
  top(i: number): number {
    while (this.built <= this.hs.length) {
      this.tops[this.built] = this.tops[this.built - 1]! + this.hs[this.built - 1]!;
      this.built++;
    }
    return this.tops[i]!;
  }
  /** The message whose span holds y: the last i with top(i) <= y, clamped to the list. */
  indexAt(y: number): number {
    this.top(this.hs.length);
    let lo = 0;
    let hi = this.hs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.tops[mid]! <= y) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, lo);
  }
}
