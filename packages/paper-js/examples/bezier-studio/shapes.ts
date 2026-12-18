// Shape stamps (star, circle, rounded rectangle, hexagon) and the starting composition
import paper from 'paper';
import { ART_H, ART_W, INK, PALETTE, type Doc } from './doc.ts';

export type Stamp = 'star' | 'circle' | 'round' | 'hex';

/** The ink outline every shape gets, so shapes of any colour read on the paper. */
export function inked(item: paper.Item, fill: string | null): void {
  item.fillColor = fill === null ? null : new paper.Color(fill);
  item.strokeColor = new paper.Color(INK);
  item.strokeWidth = 2;
  item.strokeJoin = 'round';
  item.strokeCap = 'round';
}

function build(kind: Stamp, at: paper.Point, size: number): paper.Path {
  switch (kind) {
    case 'star':
      return new paper.Path.Star({ center: at, points: 5, radius1: size * 0.45, radius2: size, insert: false });
    case 'circle':
      return new paper.Path.Circle({ center: at, radius: size * 0.9, insert: false });
    case 'round':
      return new paper.Path.Rectangle({
        rectangle: new paper.Rectangle(at.x - size * 1.1, at.y - size * 0.75, size * 2.2, size * 1.5),
        radius: size * 0.3,
        insert: false,
      });
    case 'hex':
      return new paper.Path.RegularPolygon({ center: at, sides: 6, radius: size, insert: false });
  }
}

/** Adds a shape in the doc's colour, selects it and records a history state. */
export function stamp(doc: Doc, kind: Stamp, at?: paper.Point, size = 52): paper.Path {
  doc.settle();
  // Successive stamps step across the page so they don't sit exactly on top of one another.
  const n = doc.art.children.length % 5;
  const spot = at ?? new paper.Point(ART_W / 2 + (n - 2) * 34, ART_H / 2 + ((n * 2) % 5 - 2) * 26);
  const path = build(kind, spot, size);
  inked(path, doc.color);
  doc.art.addChild(path);
  doc.pending = null;
  doc.select([path]);
  doc.commit();
  return path;
}

/** The composition the artboard opens with: overlapping shapes, ready for booleans. */
export function seed(doc: Doc): void {
  const [vermilion, amber, butter, , teal, indigo] = PALETTE;
  const add = (path: paper.Path, hex: string): paper.Path => {
    inked(path, hex);
    doc.art.addChild(path);
    return path;
  };
  add(build('round', new paper.Point(332, 202), 50), indigo.hex);
  add(build('circle', new paper.Point(150, 150), 82), teal.hex);
  add(build('star', new paper.Point(320, 108), 78), vermilion.hex);
  add(build('circle', new paper.Point(92, 66), 34), amber.hex);
  // A free-form blob: six points, smoothed.
  const blob = new paper.Path({
    segments: [[214, 28], [262, 52], [250, 104], [204, 118], [172, 84], [182, 46]],
    closed: true,
    insert: false,
  });
  blob.smooth({ type: 'continuous' });
  add(blob, butter.hex);
  doc.history.reset();
}
