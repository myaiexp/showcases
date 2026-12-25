// The denomination numeral: digit skeletons stroked wide, outlined into areas, united, filled with fine lines
import paper from 'paper';
import { combine } from '../../shared/combine.ts';
import { DIGITS, DIGIT_H, DIGIT_W } from './data.ts';

const GAP = 1.5;
const PEN = 1.25;

/** Width of `text` in digit-grid units. */
export function numeralWidth(text: string): number {
  return text.length * DIGIT_W + (text.length - 1) * GAP + PEN;
}

/**
 * The numeral as one united area, `unit` px per grid unit, its top-left at the origin. Each polyline
 * is stroked with a round pen and `outline()`d; `unite()` merges the overlaps into one compound path.
 */
export function buildNumeral(text: string, unit: number): paper.PathItem {
  let merged: paper.PathItem | null = null;
  [...text].forEach((ch, i) => {
    const dx = i * (DIGIT_W + GAP) + PEN / 2;
    for (const poly of DIGITS[ch] ?? []) {
      const pts = poly.map(([x, y]) => new paper.Point(x + dx, y + PEN / 2));
      const first = pts[0]!;
      const last = pts[pts.length - 1]!;
      const closed = pts.length > 2 && first.equals(last);
      if (closed) pts.pop();
      const line = new paper.Path({ segments: pts, closed, insert: false });
      line.strokeWidth = PEN;
      line.strokeColor = new paper.Color('#000');
      line.strokeJoin = 'round';
      line.strokeCap = 'round';
      const area = line.outline({ insert: false });
      merged = merged ? combine('unite', merged, area) : area;
    }
  });
  const out = merged ?? new paper.Path({ insert: false });
  out.scale(unit, new paper.Point(0, 0));
  return out;
}

export function numeralHeight(unit: number): number {
  return (DIGIT_H + PEN) * unit;
}

/** A diagonal-hatch colour: one `PatternDefinition` tile of three fine lines, repeated. */
export function hatch(color: string, pitch: number, width: number): paper.Color {
  const ink = new paper.Color(color);
  const line = (a: [number, number], b: [number, number]): paper.Path => {
    const p = new paper.Path.Line({ from: a, to: b, insert: false });
    p.strokeColor = ink;
    p.strokeWidth = width;
    return p;
  };
  const tile = new paper.Group({
    children: [line([0, pitch], [pitch, 0]), line([-pitch / 2, pitch / 2], [pitch / 2, -pitch / 2]), line([pitch / 2, pitch * 1.5], [pitch * 1.5, pitch / 2])],
    insert: false,
  });
  const def = new paper.PatternDefinition(tile, { tile: new paper.Rectangle(0, 0, pitch, pitch) });
  return new paper.Color(def);
}

/** The numeral as the note prints it: hatch fill inside a keyline of the same ink. */
export function styleNumeral(item: paper.PathItem, color: string): void {
  item.fillColor = hatch(color, 1.5, 0.32);
  item.strokeColor = new paper.Color(color);
  item.strokeWidth = 0.7;
  item.strokeJoin = 'round';
}
