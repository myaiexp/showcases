// Microtext and the printed lettering: PathText along the frame and around the rosettes, PointText for the rest
import paper from 'paper';
import { MICRO } from './data.ts';

/** Inter at this size averages about this many em per capital, so it sets how much text a path takes. */
const EM_PER_CHAR = 0.68;

/** The motto repeated to cover `length` px of path at `size`; what overruns the path is not drawn. */
function fill(length: number, size: number): string {
  const chars = Math.ceil((length / (size * EM_PER_CHAR)) * 1.06);
  return MICRO.repeat(Math.ceil(chars / MICRO.length)).slice(0, chars);
}

/** Microtext set along `path` (kept, unpainted, in `into` so the text has something to follow). */
export function microLine(into: paper.Group, path: paper.Path, size: number, color: string): paper.PathText {
  path.strokeColor = null;
  into.addChild(path);
  const text = new paper.PathText({ textPath: path, content: fill(path.length, size) });
  text.fontFamily = 'Inter';
  text.fontSize = size;
  text.fontWeight = 600;
  text.fillColor = new paper.Color(color);
  into.addChild(text);
  return text;
}

export interface Lettering {
  content: string;
  at: [number, number];
  size: number;
  color: string;
  family: 'Lora' | 'Inter';
  weight?: number;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
}

export function letter(into: paper.Group, o: Lettering): paper.PointText {
  const text = new paper.PointText({ point: o.at, content: o.content });
  text.fontFamily = o.family;
  text.fontSize = o.size;
  text.fontWeight = o.weight ?? 400;
  text.fontStyle = o.italic ? 'italic' : 'normal';
  text.justification = o.align ?? 'left';
  text.fillColor = new paper.Color(o.color);
  into.addChild(text);
  return text;
}
