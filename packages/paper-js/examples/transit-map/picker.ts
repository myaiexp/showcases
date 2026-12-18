// Pointer input for the full view: tap a station to set the origin, then another for the destination
import paper from 'paper';
import type { Transit } from './map.ts';

/** Generous so a fingertip lands on a station: screen pixels, divided by the zoom for project units. */
const HIT = 26;

export function createPicker(scope: paper.PaperScope, tm: Transit, canvas: HTMLCanvasElement): void {
  const tool = new paper.Tool();
  const near = (p: paper.Point): number | null => tm.stationAt(p, HIT / scope.view.zoom);
  tool.onMouseDown = (e: paper.ToolEvent) => {
    const id = near(e.point);
    if (id !== null) tm.pick(id);
  };
  tool.onMouseMove = (e: paper.ToolEvent) => {
    const id = near(e.point);
    tm.hover(id);
    canvas.style.cursor = id === null ? 'default' : 'pointer';
  };
}
