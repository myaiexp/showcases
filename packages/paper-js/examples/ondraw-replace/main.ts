// onDraw: returning false replaces an item's drawing, here with a ring of canvas dots
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface DrawEvent {
  context: CanvasRenderingContext2D;
  preventDefault(): void;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The circle is a normal path. Its onDraw paints dots and returns false, so Paper skips the fill and stroke.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const circle = new Path.Circle({ center: [280, 200], radius: 120, fillColor: new Color('#5b7cff'), strokeColor: new Color('white'), strokeWidth: 4 });
  let replace = true;
  let t = 0;
  circle.onDraw = (event: DrawEvent) => {
    if (!replace) return undefined;
    const c = event.context;
    const radius = circle.bounds.width / 2;
    const { x, y } = circle.bounds.center;
    for (let ring = 1; ring <= 6; ring++) {
      const n = ring * 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * (ring % 2 ? 1 : -1) * 0.3;
        c.fillStyle = `hsl(${180 + ring * 25 + Math.sin(t + i) * 20} 80% 65%)`;
        c.beginPath();
        c.arc(x + Math.cos(a) * ring * (radius / 6.5), y + Math.sin(a) * ring * (radius / 6.5), 2 + ring * 0.9, 0, Math.PI * 2);
        c.fill();
      }
    }
    return false;
  };
  scope.view.onFrame = (event: { time: number }) => {
    t = event.time;
    circle.scale(1 + Math.sin(t * 2) * 0.002);
  };
  checkbox(stage, 'replace drawing', true, (v) => (replace = v));
  return stage.dispose;
};

export default mount;
