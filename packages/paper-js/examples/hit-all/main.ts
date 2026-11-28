// Hit test: hitTestAll returns every item under a point, here lighting up a stack of circles
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'project.hitTestAll(point, { fill: true }) lists all overlapping circles, topmost first; plain hitTest returns only the first.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const circles: paper.Path[] = [];
  for (let i = 0; i < 7; i++) {
    const c = new Path.Circle({ center: [110 + i * 56, 200 + (i % 2 ? 30 : -30)], radius: 70 });
    c.data.hue = i * 50;
    circles.push(c);
  }
  const info = readout(stage);
  let mouse: paper.Point | null = null;
  scope.view.onMouseMove = (e: { point: paper.Point }) => (mouse = e.point);
  scope.view.onMouseLeave = () => (mouse = null);
  scope.view.onFrame = (event: { time: number }) => {
    const p = mouse ?? new Point(280 + Math.sin(event.time * 0.8) * 190, 200 + Math.cos(event.time * 1.3) * 90);
    const hits = scope.project.hitTestAll(p, { fill: true });
    const hitItems = new Set(hits.map((h) => h.item));
    for (const c of circles) {
      const on = hitItems.has(c);
      c.fillColor = new Color({ hue: c.data.hue as number, saturation: 0.6, brightness: 1, alpha: on ? 0.85 : 0.14 });
      c.strokeColor = new Color({ hue: c.data.hue as number, saturation: 0.6, brightness: 1, alpha: on ? 1 : 0.4 });
    }
    if (info) info.textContent = `hitTestAll: ${hits.length} items under the pointer`;
  };
  return stage.dispose;
};

export default mount;
