// The select tool: pick shapes, move them, drag their points and handles, finish a pending boolean
import paper from 'paper';
import type { Doc } from './doc.ts';
import { applyBoolean } from './ops.ts';

/** Screen pixels around the pointer that count as touching a point, handle or stroke. */
const TOUCH = 9;

type Drag =
  | { kind: 'move' }
  | { kind: 'point'; segment: paper.Segment }
  | { kind: 'handle'; segment: paper.Segment; out: boolean; smooth: boolean };

/** The point or handle of a selected path under `p`, if any (the anchor wins over its handles). */
function hitPoint(doc: Doc, p: paper.Point): Extract<Drag, { segment: paper.Segment }> | null {
  const tolerance = TOUCH / doc.zoom;
  for (const item of doc.items) {
    if (!(item instanceof paper.Path)) continue;
    const base = { fill: false, stroke: false, selected: true, tolerance };
    const anchor = item.hitTest(p, { ...base, segments: true });
    if (anchor?.segment) return { kind: 'point', segment: anchor.segment };
    const handle = item.hitTest(p, { ...base, handles: true });
    if (handle?.segment) {
      const out = handle.type === 'handle-out';
      // A smooth point keeps its two handles in line while one of them is dragged.
      return { kind: 'handle', segment: handle.segment, out, smooth: handle.segment.isSmooth() };
    }
  }
  return null;
}

export function createSelect(doc: Doc): paper.Tool {
  const tool = new paper.Tool();
  let drag: Drag | null = null;
  let last = new paper.Point(0, 0);
  let moved = false;
  let lastTap: { segment: paper.Segment; at: number } | null = null;

  tool.onMouseDown = (e: paper.ToolEvent) => {
    drag = null;
    moved = false;
    last = e.point;
    doc.settle();
    if (!doc.pending) {
      const point = hitPoint(doc, e.point);
      if (point) {
        drag = point;
        return;
      }
    }
    const hit = doc.scope.project.hitTest(e.point, {
      fill: true,
      stroke: true,
      tolerance: (TOUCH * 0.7) / doc.zoom,
      match: (h: paper.HitResult) => h.item.parent === doc.art,
    });
    if (!hit) {
      if (doc.pending) doc.say('');
      doc.clear();
      return;
    }
    const item = hit.item;
    const first = doc.items[0];
    if (doc.pending && first && first !== item) {
      applyBoolean(doc, doc.pending, first, item);
      return;
    }
    if (e.modifiers.shift) doc.toggle(item);
    else if (!doc.items.includes(item)) doc.select([item]);
    if (doc.items.includes(item)) drag = { kind: 'move' };
  };

  tool.onMouseDrag = (e: paper.ToolEvent) => {
    if (!drag) return;
    const step = e.point.subtract(last);
    last = e.point;
    if (e.point.getDistance(e.downPoint) * doc.zoom > 2) moved = true;
    if (drag.kind === 'move') {
      for (const item of doc.items) item.position = item.position.add(step);
    } else if (drag.kind === 'point') {
      drag.segment.point = drag.segment.point.add(step);
    } else {
      const { segment, out } = drag;
      const v = e.point.subtract(segment.point);
      const other = out ? segment.handleIn : segment.handleOut;
      if (out) segment.handleOut = v;
      else segment.handleIn = v;
      if (drag.smooth && v.length > 0.01) {
        const mirrored = v.normalize(-other.length);
        if (out) segment.handleIn = mirrored;
        else segment.handleOut = mirrored;
      }
    }
  };

  tool.onMouseUp = () => {
    const done = drag;
    drag = null;
    if (moved) {
      doc.commit();
      lastTap = null;
      return;
    }
    // Two quick taps on a point turn it into a corner, or into a smooth curve point.
    if (done && done.kind === 'point') {
      const now = Date.now();
      if (lastTap && lastTap.segment === done.segment && now - lastTap.at < 400) {
        const s = done.segment;
        if (s.hasHandles()) s.clearHandles();
        else s.smooth({ type: 'continuous' });
        doc.say(s.hasHandles() ? 'Smooth point' : 'Corner point');
        doc.commit();
        lastTap = null;
      } else lastTap = { segment: done.segment, at: now };
    }
  };

  tool.onMouseMove = (e: paper.ToolEvent) => {
    const over = !doc.pending && hitPoint(doc, e.point);
    doc.cursor(doc.pending ? 'copy' : over ? 'pointer' : 'default');
  };
  return tool;
}
