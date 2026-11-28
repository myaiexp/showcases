// onDraw: a handler draws a glow with the canvas API beneath an item's own drawing
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface DrawEvent {
  item: paper.Item;
  context: CanvasRenderingContext2D;
  pixelRatio: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'star.onDraw runs just before the default drawing, in the item\'s own coordinates (here the project\'s, as the star has no matrix). What it draws is not part of its bounds or hit testing.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const star = new Path.Star({ center: [280, 200], points: 7, radius1: 60, radius2: 110, fillColor: new Color('#1b1f2a'), strokeColor: new Color('#ffe08a'), strokeWidth: 3 });
  let glow = true;
  let pulse = 0;
  star.onDraw = (event: DrawEvent) => {
    if (!glow) return;
    const c = event.context;
    const { x, y } = event.item.bounds.center;
    const r = 150 + pulse * 30;
    const g = c.createRadialGradient(x, y, 20, x, y, r);
    g.addColorStop(0, 'rgba(255, 190, 80, 0.85)');
    g.addColorStop(1, 'rgba(255, 90, 60, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  scope.view.onFrame = (event: { time: number }) => {
    pulse = Math.sin(event.time * 2.5);
    star.rotate(0.5);
  };
  checkbox(stage, 'glow', true, (v) => (glow = v));
  return stage.dispose;
};

export default mount;
