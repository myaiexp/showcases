// Item#visible: hidden items stay in the project but are not drawn
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Five shapes switch on and off; they are never removed, only hidden. Toggle each in the full view.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const colors = ['#5ad1ff', '#ff6fb5', '#ffc857', '#7cf5c0', '#a78bfa'];
  const shapes: paper.Path[] = [
    new Path.Circle({ center: [90, 200], radius: 55 }),
    new Path.Rectangle({ point: [175, 145], size: [110, 110], radius: 10 }),
    new Path.RegularPolygon({ center: [380, 200], sides: 3, radius: 65 }),
    new Path.Star({ center: [490, 200], points: 6, radius1: 62, radius2: 30 }),
    new Path.Ellipse({ center: [280, 330], size: [220, 60] }),
  ];
  shapes.forEach((s, i) => {
    s.fillColor = new Color(colors[i]!);
    s.visible = i % 2 === 0;
  });
  shapes.forEach((s, i) => checkbox(stage, `item ${i + 1}`, s.visible, (v) => (s.visible = v)));

  let step = 0;
  scope.view.onFrame = (event: { count: number }) => {
    if (event.count % 30 !== 0 || (!stage.preview && stage.bar?.childElementCount)) return;
    const i = step++ % shapes.length;
    shapes[i]!.visible = !shapes[i]!.visible;
  };
  return stage.dispose;
};

export default mount;
