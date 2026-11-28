// onDrawSelection: a handler draws diamonds for a selected path instead of the default handles
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface SelectionEvent {
  item: paper.Path;
  context: CanvasRenderingContext2D;
  matrix: paper.Matrix;
  color: paper.Color;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'path.selected = true; path.onDrawSelection draws in view pixels, with event.matrix mapping the path to them. Returning false drops the default.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const blob = new Path({ closed: true, fillColor: new Color(1, 1, 1, 0.12), strokeColor: new Color('#9bd0ff'), strokeWidth: 3 });
  for (let i = 0; i < 7; i++) blob.add([280 + Math.cos((i / 7) * Math.PI * 2) * 110, 200 + Math.sin((i / 7) * Math.PI * 2) * 110]);
  blob.smooth();
  const base = blob.segments.map((s) => s.point.clone());
  blob.selected = true;
  let custom = true;
  blob.onDrawSelection = (event: SelectionEvent) => {
    if (!custom) return undefined;
    const c = event.context;
    c.fillStyle = '#ffd166';
    c.strokeStyle = '#12151b';
    c.lineWidth = 2;
    for (const s of event.item.segments) {
      const p = event.matrix.transform(s.point);
      c.beginPath();
      c.moveTo(p.x, p.y - 8);
      c.lineTo(p.x + 8, p.y);
      c.lineTo(p.x, p.y + 8);
      c.lineTo(p.x - 8, p.y);
      c.closePath();
      c.fill();
      c.stroke();
    }
    return false;
  };
  scope.view.onFrame = (event: { time: number }) => {
    blob.segments.forEach((s, i) => (s.point = base[i]!.add([Math.sin(event.time * 1.3 + i) * 18, Math.cos(event.time + i * 2) * 18])));
  };
  checkbox(stage, 'custom selection', true, (v) => (custom = v));
  return stage.dispose;
};

export default mount;
