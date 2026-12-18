// The glass cutter: drag scores a live guide and cuts on release; a tap recolours a pane
import paper from 'paper';
import type { Glass } from './glass.ts';

const DRAG_PX = 7;

export function createCutter(scope: paper.PaperScope, glass: Glass): paper.Group {
  const guide = new paper.Group({ locked: true });
  const ruler = new paper.Path.Line({
    from: [0, 0],
    to: [0, 0],
    strokeColor: new paper.Color(1, 0.96, 0.85, 0.55),
    strokeWidth: 2,
    dashArray: [3, 9],
    strokeCap: 'round',
    parent: guide,
  });
  const score = new paper.Path.Line({
    from: [0, 0],
    to: [0, 0],
    strokeColor: '#fff6dc',
    strokeWidth: 4,
    strokeCap: 'round',
    shadowColor: new paper.Color(1, 0.9, 0.6, 0.9),
    shadowBlur: 10,
    parent: guide,
  });
  guide.visible = false;

  const tool = new paper.Tool();
  let dragging = false;
  tool.onMouseDown = () => {
    dragging = false;
  };
  tool.onMouseDrag = (e: paper.ToolEvent) => {
    const far = e.downPoint.getDistance(e.point) * scope.view.zoom > DRAG_PX;
    if (!far && !dragging) return;
    dragging = true;
    const dir = e.point.subtract(e.downPoint);
    const long = dir.normalize(2000);
    score.firstSegment.point = e.downPoint;
    score.lastSegment.point = e.point;
    ruler.firstSegment.point = e.downPoint.subtract(long);
    ruler.lastSegment.point = e.downPoint.add(long);
    guide.visible = true;
  };
  tool.onMouseUp = (e: paper.ToolEvent) => {
    guide.visible = false;
    if (dragging) glass.cut(e.downPoint, e.point);
    else glass.tap(e.point);
    dragging = false;
  };
  return guide;
}
