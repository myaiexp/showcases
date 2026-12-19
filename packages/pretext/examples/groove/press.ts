// Pressing: lays a text into concentric rings, one Pretext line per ring, words placed by angle
import {
  layoutNextLineRange,
  materializeLineRange,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';

/** A word on a ring: start angle and angular span from the ring's lead-in, and its width in px. */
export type RingWord = { text: string; angle: number; span: number; w: number };
export type Ring = { radius: number; text: string; words: RingWord[]; end: number };

const TAU = Math.PI * 2;

/** The words of one line, advancing by each segment's width plus the letter spacing after it. */
function wordsOf(p: PreparedTextWithSegments, start: LayoutCursor, end: LayoutCursor, ls: number, r: number): RingWord[] {
  let last = end.segmentIndex - 1;
  while (last >= start.segmentIndex && p.kinds[last] === 'space') last--; // hangs past the line's end
  const out: RingWord[] = [];
  let x = 0;
  let cur: { text: string; x0: number; x1: number } | null = null;
  const close = (): void => {
    if (cur) out.push({ text: cur.text, angle: cur.x0 / r, span: (cur.x1 - cur.x0) / r, w: cur.x1 - cur.x0 });
    cur = null;
  };
  for (let i = start.segmentIndex; i <= last; i++) {
    const adv = p.widths[i]! + ls;
    if (p.kinds[i] === 'text') {
      if (!cur) cur = { text: '', x0: x, x1: x };
      cur.text += p.segments[i];
      cur.x1 = x + adv - ls;
    } else close();
    x += adv;
  }
  close();
  return out;
}

/**
 * Presses the text into rings at the given radii (outermost first). Ring k is one line of
 * layoutNextLineRange at width (2π − gapAngle) × radius, so inner rings take fewer words. A line
 * that starts or ends inside a segment is measured from its materialised text as one chunk.
 * `done` says whether the whole text found room.
 */
export function pressed(
  prepared: PreparedTextWithSegments,
  radii: number[],
  gapAngle: number,
  letterSpacing: number,
): { rings: Ring[]; done: boolean } {
  const rings: Ring[] = [];
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
  for (const radius of radii) {
    const range = layoutNextLineRange(prepared, (TAU - gapAngle) * radius, cursor);
    if (!range) return { rings, done: true };
    let words: RingWord[];
    if (range.start.graphemeIndex > 0 || range.end.graphemeIndex > 0) {
      const text = materializeLineRange(prepared, range).text.trim();
      words = [{ text, angle: 0, span: range.width / radius, w: range.width }];
    } else words = wordsOf(prepared, range.start, range.end, letterSpacing, radius);
    cursor = range.end;
    const lastWord = words[words.length - 1];
    rings.push({
      radius,
      text: words.map((w) => w.text).join(' '),
      words,
      end: lastWord ? lastWord.angle + lastWord.span : 0,
    });
  }
  return { rings, done: layoutNextLineRange(prepared, 1e6, cursor) === null };
}

/** The rings alone: see `pressed`. */
export const press = (prepared: PreparedTextWithSegments, radii: number[], gapAngle: number, letterSpacing: number): Ring[] =>
  pressed(prepared, radii, gapAngle, letterSpacing).rings;
