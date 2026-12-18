// Cutting input: a lasso drag, or a tap that stamps a triangle, circle or diamond notch
import paper from 'paper';
import type { Wedge } from './wedge.ts';

export type CutTool = 'lasso' | 'triangle' | 'circle' | 'diamond';

export interface Cutter {
  tool: CutTool;
  /** False while the paper is unfolded or moving: input is ignored. */
  enabled: boolean;
  /** A press while disabled (the flake is open): the piece folds it back. */
  onBlockedTap?: () => void;
}

/** A stamp's shape centred on `edge`, its point aimed along `inward` (into the paper). */
function stamp(kind: Exclude<CutTool, 'lasso'>, edge: paper.Point, inward: paper.Point): paper.Path {
  const r = 12 + edge.length * 0.06;
  const opts = { center: edge, radius: r, insert: false };
  const shape =
    kind === 'circle' ? new paper.Path.Circle(opts) : new paper.Path.RegularPolygon({ ...opts, sides: kind === 'triangle' ? 3 : 4 });
  // Regular polygons start pointing up (-y), which is angle -90.
  shape.rotate(inward.angle + 90, edge);
  return shape;
}

/**
 * Registers a Tool on the active scope. A lasso drag is simplified, closed and cut on release;
 * tiny lassos are ignored. `onCut` runs after every attempt with whether the paper changed.
 */
export function createCutter(wedge: Wedge, fx: paper.Group, view: paper.View, onCut: (cut: boolean) => void): Cutter {
  const cutter: Cutter = { tool: 'lasso', enabled: true };
  const tool = new paper.Tool();
  let line: paper.Path | null = null;

  tool.onMouseDown = (e: paper.ToolEvent) => {
    if (!cutter.enabled) return cutter.onBlockedTap?.();
    if (cutter.tool !== 'lasso') return;
    line = new paper.Path({
      strokeColor: new paper.Color('#ffd98a'),
      strokeWidth: 3 / view.zoom,
      strokeCap: 'round',
      strokeJoin: 'round',
      parent: fx,
    });
    line.add(e.point);
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    line?.add(e.point);
  };
  tool.onMouseUp = (e: paper.ToolEvent) => {
    if (!cutter.enabled) {
      line?.remove();
      line = null;
      return;
    }
    if (cutter.tool !== 'lasso') {
      const local = wedge.toLocal(e.point);
      // A stamp always snaps to the nearest edge, fold or rim: that is where a real notch is cut.
      const edge = wedge.item.getNearestPoint(local);
      const toward = wedge.item.contains(local) ? local.subtract(edge) : edge.subtract(local);
      const inward = toward.length < 1 ? new paper.Point(1, 0).subtract(edge).normalize() : toward;
      onCut(wedge.cut(stamp(cutter.tool, edge, inward)));
      return;
    }
    if (!line) return;
    line.add(e.point);
    const points = line.segments.map((s) => wedge.toLocal(s.point));
    const long = line.length * view.zoom > 28;
    line.remove();
    line = null;
    if (!long || points.length < 4) return onCut(false);
    const shape = new paper.Path({ segments: points, insert: false });
    shape.simplify(2.5);
    shape.closed = true;
    onCut(wedge.cut(shape));
  };
  return cutter;
}
