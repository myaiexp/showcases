// Direct manipulation: dragging on the note turns the rosette nearest the pointer (mouse or touch)
import paper from 'paper';
import type { Plate } from './plate.ts';
import { BIG, SMALL } from './plate.ts';

/** Installs the tool; the scope must be active. Items are tested in note coordinates, so zoom and layout don't matter. */
export function installDrag(plate: Plate, onTurn: () => void): paper.Tool {
  const tool = new paper.Tool();
  let target: paper.Group | null = null;
  let centre = new paper.Point(0, 0);
  let startAngle = 0;
  let startRotation = 0;

  tool.onMouseDown = (e: paper.ToolEvent) => {
    const p = plate.note.globalToLocal(e.point);
    const dBig = p.getDistance(new paper.Point(BIG.x, BIG.y)) / BIG.r;
    const dSmall = p.getDistance(new paper.Point(SMALL.x, SMALL.y)) / SMALL.r;
    // Only a press on a rosette turns it: one on the paper or the desk does nothing.
    if (Math.min(dBig, dSmall) > 1.1) {
      target = null;
      return;
    }
    const useSmall = dSmall < dBig;
    target = useSmall ? plate.small : plate.big;
    centre = new paper.Point(useSmall ? SMALL.x : BIG.x, useSmall ? SMALL.y : BIG.y);
    startAngle = p.subtract(centre).angle;
    startRotation = target.rotation;
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    if (!target) return;
    const p = plate.note.globalToLocal(e.point);
    target.rotation = startRotation + (p.subtract(centre).angle - startAngle);
    onTurn();
  };
  tool.onMouseUp = () => {
    target = null;
  };
  return tool;
}
