// The drawing tool: drag a live stroke, then simplify it into a tube on release
import paper from 'paper';
import type { Rig } from './rig.ts';
import { lighten, NEON } from './tube.ts';

export interface Pen {
  /** Index into NEON. */
  color: number;
}

const MIN_LENGTH = 26;

export function createDrawTool(rig: Rig, pen: Pen, onDraw: () => void): paper.Tool {
  const tool = new paper.Tool();
  tool.minDistance = 4;
  let live: paper.Path | null = null;
  let halo: paper.Path | null = null;

  const drop = (): void => {
    live?.remove();
    halo?.remove();
    live = halo = null;
  };

  tool.onMouseDown = (e: paper.ToolEvent) => {
    drop();
    const hex = NEON[pen.color]!.hex;
    // No shadow while dragging: a wide additive stroke stands in for the glow.
    live = new paper.Path({
      segments: [e.point],
      strokeColor: new paper.Color(hex),
      strokeWidth: 6,
      strokeCap: 'round',
      strokeJoin: 'round',
    });
    halo = new paper.Path({
      segments: [e.point],
      strokeColor: lighten(hex, 0, 0.35),
      strokeWidth: 13,
      strokeCap: 'round',
      strokeJoin: 'round',
      blendMode: 'add',
    });
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    live?.add(e.point);
    halo?.add(e.point);
  };
  tool.onMouseUp = (e: paper.ToolEvent) => {
    if (!live) return;
    try {
      live.add(e.point);
      live.simplify(6);
      if (live.length >= MIN_LENGTH) {
        // A tube drawn with the sign switched off switches it on first.
        if (!rig.lit) rig.power(true);
        rig.add(live, pen.color, { drawOn: true });
        onDraw();
      }
    } catch (err) {
      console.error('neon tube failed', err);
    } finally {
      drop();
    }
  };
  return tool;
}
