// The pen tool: click for a corner, drag for symmetric handles, click the first point to close
import paper from 'paper';
import { ACCENT, INK, type Doc } from './doc.ts';
import { inked } from './shapes.ts';

/** Screen pixels within which a click lands on the first point and closes the path. */
const CLOSE_RADIUS = 11;

export interface Pen {
  tool: paper.Tool;
  readonly drawing: boolean;
}

export function createPen(doc: Doc): Pen {
  const tool = new paper.Tool();
  let path: paper.Path | null = null;
  let closing = false;
  // The rubber band from the last point to the pointer, and the ring on the first point.
  const band = new paper.Path({ strokeColor: new paper.Color(ACCENT), strokeWidth: 1.5, dashArray: [5, 4], strokeScaling: false, insert: false });
  const ring = new paper.Path.Circle({
    center: [0, 0],
    radius: CLOSE_RADIUS * 0.6,
    strokeColor: new paper.Color(ACCENT),
    fillColor: new paper.Color(1, 1, 1, 0.9),
    strokeWidth: 2,
    strokeScaling: false,
    applyMatrix: false,
    visible: false,
    insert: false,
  });
  doc.overlay.addChildren([band, ring]);

  let ringHot = false;
  const sync = (pointer?: paper.Point): void => {
    const last = path?.lastSegment;
    band.removeSegments();
    if (path && last && pointer && !closing) {
      band.add(new paper.Segment(last.point, undefined, last.handleOut));
      band.add(pointer);
    }
    ring.visible = !!path && path.segments.length > 2;
    if (path && ring.visible) {
      ring.position = path.firstSegment.point;
      ring.scaling = new paper.Point(1 / doc.zoom, 1 / doc.zoom);
      const hot = !!pointer && nearFirst(pointer);
      if (hot !== ringHot) {
        ringHot = hot;
        ring.fillColor = new paper.Color(hot ? ACCENT : '#ffffff');
      }
    }
  };
  const nearFirst = (p: paper.Point): boolean =>
    !!path && path.segments.length > 2 && p.getDistance(path.firstSegment.point) * doc.zoom < CLOSE_RADIUS;

  const finish = (): void => {
    const done = path;
    path = null;
    closing = false;
    sync();
    if (!done) return;
    doc.draft = null;
    if (done.segments.length < 2) {
      done.remove();
      return;
    }
    if (done.closed) done.fillColor = new paper.Color(doc.color);
    else done.strokeColor = new paper.Color(doc.color);
    doc.select([done]);
    doc.say(done.closed ? 'Closed shape' : 'Path finished');
    doc.commit();
  };
  const cancel = (): boolean => {
    if (!path) return false;
    path.remove();
    path = null;
    closing = false;
    doc.draft = null;
    sync();
    doc.say('Path cancelled');
    return true;
  };
  const draft = { finish, cancel };

  tool.onMouseDown = (e: paper.ToolEvent) => {
    if (path && nearFirst(e.point)) {
      path.closed = true;
      closing = true;
      finish();
      return;
    }
    if (!path) {
      doc.clear();
      path = new paper.Path({ insert: false });
      inked(path, null);
      path.strokeColor = new paper.Color(INK);
      doc.art.addChild(path);
      path.fullySelected = true;
      path.selectedColor = new paper.Color(ACCENT);
      doc.draft = draft;
      doc.say('Click for a corner, drag for a curve. Click the first point to close');
    }
    path.add(new paper.Segment(e.point));
    sync(e.point);
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    const seg = path?.lastSegment;
    if (!seg || closing) return;
    const out = e.point.subtract(seg.point);
    seg.handleOut = out;
    seg.handleIn = out.multiply(-1);
    sync(e.point);
  };
  tool.onMouseMove = (e: paper.ToolEvent) => sync(e.point);

  return {
    tool,
    get drawing() {
      return path !== null;
    },
  };
}
