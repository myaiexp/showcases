// The card's script: a ghost pen draws a shape, a star is stamped, the two are united, then it resets
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import { PALETTE, type Doc } from './doc.ts';
import { recolor, startBoolean } from './ops.ts';
import { seed, stamp } from './shapes.ts';

const P = (x: number, y: number): paper.Point => new paper.Point(x, y);

export function runCard(stage: Stage, doc: Doc): void {
  const ghost = stage.ghost(doc.scope.view);
  /** Moves the pointer to `to` (showing the pen's rubber band), then clicks there. */
  const click = async (from: paper.Point, to: paper.Point): Promise<void> => {
    await ghost.hover([from, to], 420);
    await ghost.click(to);
  };
  stage.repeat(async () => {
    doc.setTool('select');
    doc.select([]);
    doc.art.removeChildren();
    seed(doc);
    await stage.wait(900);

    // The pen: three points, the middle one dragged out into a curve, then the first to close.
    recolor(doc, PALETTE[4].hex);
    doc.setTool('pen');
    const a = P(52, 334);
    const b = P(128, 274);
    const c = P(206, 334);
    await click(P(30, 296), a);
    await ghost.hover([a, b], 420);
    await ghost.drag([b, P(176, 252)], 480);
    await click(b.add(P(48, -22)), c);
    await click(c, a);
    await stage.wait(500);

    // A star stamped across the shape's right-hand corner, then both selected and united.
    const shape = doc.items[0]!;
    doc.setTool('select');
    doc.select([]);
    recolor(doc, PALETTE[1].hex);
    const star = stamp(doc, 'star', P(196, 312), 44);
    await stage.wait(700);
    doc.select([shape, star]);
    await stage.wait(600);
    startBoolean(doc, 'unite');
    await stage.wait(2600);
  }, 300);
}
