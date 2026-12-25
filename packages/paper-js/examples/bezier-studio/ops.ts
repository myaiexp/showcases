// Document operations: booleans, smooth, simplify, delete and colour. Buttons, keys and the card share them.
import paper from 'paper';
import { combine } from '../../shared/combine.ts';
import { PALETTE, type BoolOp, type Doc } from './doc.ts';

export const BOOL_PROMPT: Record<BoolOp, string> = {
  unite: 'Pick the second shape to unite with',
  subtract: 'Pick the shape to cut away',
  intersect: 'Pick the shape to intersect with',
  exclude: 'Pick the shape to exclude with',
  divide: 'Pick the shape to divide with',
};

const DONE: Record<BoolOp, string> = {
  unite: 'United',
  subtract: 'Subtracted',
  intersect: 'Intersected',
  exclude: 'Excluded',
  divide: 'Divided',
};

/** True for items a boolean can take: closed paths and compound paths. */
export function isShape(item: paper.Item): item is paper.PathItem {
  return item instanceof paper.CompoundPath || (item instanceof paper.Path && item.closed);
}

/** The editable paths of an item: itself, or the children of a compound path. */
function pathsOf(item: paper.Item): paper.Path[] {
  if (item instanceof paper.Path) return [item];
  if (item instanceof paper.CompoundPath) return item.children.filter((c): c is paper.Path => c instanceof paper.Path);
  return [];
}

/**
 * Combines `a` and `b`; the result takes `a`'s style and the operands go. `divide` returns a
 * compound path whose children all share one style, so its pieces are cut out into separate
 * paths and given palette colours, to be coloured one by one.
 */
export function applyBoolean(doc: Doc, op: BoolOp, a: paper.Item, b: paper.Item): boolean {
  doc.settle();
  doc.pending = null;
  if (!isShape(a) || !isShape(b)) {
    doc.say('Booleans need two closed shapes');
    return false;
  }
  const result = combine(op, a, b);
  if (result.isEmpty()) {
    doc.say(op === 'intersect' ? "Those shapes don't overlap" : 'Nothing was left');
    result.remove();
    return false;
  }
  const at = a.index;
  let made: paper.Item[];
  if (op === 'divide' && result instanceof paper.CompoundPath) {
    made = result.children.map((child, i) => {
      const piece = (child as paper.Path).clone({ insert: false });
      piece.copyAttributes(result, true);
      piece.closed = true;
      piece.fillColor = new paper.Color(PALETTE[i % PALETTE.length]!.hex);
      return piece;
    });
    result.remove();
  } else made = [result];
  made.forEach((item, i) => doc.art.insertChild(at + i, item));
  a.remove();
  b.remove();
  doc.select(made);
  doc.say(made.length > 1 ? `Divided into ${made.length} pieces` : DONE[op]);
  doc.commit();
  return true;
}

/** A boolean button: runs on two selected shapes, or waits for the second one. */
export function startBoolean(doc: Doc, op: BoolOp): void {
  doc.settle();
  if (doc.pending === op) {
    doc.pending = null;
    doc.changed();
    return;
  }
  const [a, b] = doc.items;
  if (!a) doc.say('Select a shape first');
  else if (doc.items.length > 2) doc.say('Booleans take exactly two shapes');
  else if (b) applyBoolean(doc, op, a, b);
  else if (!isShape(a)) doc.say('Booleans need closed shapes');
  else {
    doc.pending = op;
    doc.changed();
  }
}

/** Runs `fn` on every path of the selection; true when there was at least one. */
function onPaths(doc: Doc, fn: (path: paper.Path) => void): boolean {
  doc.settle();
  const paths = doc.items.flatMap(pathsOf);
  if (paths.length === 0) {
    doc.say('Select a shape first');
    return false;
  }
  paths.forEach(fn);
  doc.paint();
  return true;
}

export function smooth(doc: Doc): void {
  if (onPaths(doc, (p) => p.smooth({ type: 'continuous' }))) {
    doc.say('Smoothed');
    doc.commit();
  }
}

export function simplify(doc: Doc): void {
  let before = 0;
  let after = 0;
  const done = onPaths(doc, (p) => {
    before += p.segments.length;
    p.simplify(3);
    after += p.segments.length;
  });
  if (done) {
    doc.say(`Simplified: ${before} points to ${after}`);
    doc.commit();
  }
}

export function remove(doc: Doc): void {
  doc.settle();
  if (doc.items.length === 0) return doc.say('Nothing selected');
  for (const item of doc.items) item.remove();
  doc.pending = null;
  doc.select([]);
  doc.say('Deleted');
  doc.commit();
}

/** Sets the colour for new shapes and recolours the selection: fill, or stroke for open paths. */
export function recolor(doc: Doc, hex: string): void {
  doc.settle();
  doc.color = hex;
  if (doc.items.length === 0) return doc.changed();
  for (const item of doc.items) {
    if (isShape(item)) item.fillColor = new paper.Color(hex);
    else item.strokeColor = new paper.Color(hex);
  }
  doc.commit();
}
