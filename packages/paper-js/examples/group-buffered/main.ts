// Group: buffered keeps a big group's drawing in a canvas until the group itself changes
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Six hundred circles in a group; a ball moves over them. In a buffered group the counter, an onDraw on one child, stays put until the group changes.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color } = paper;

  const field = new Group();
  for (let i = 0; i < 600; i++) {
    const a = i * 2.39996;
    const r = 7 * Math.sqrt(i);
    field.addChild(new Path.Circle({ center: [280 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.85], radius: 3 + (i % 5), fillColor: new Color({ hue: (i * 0.6) % 360, saturation: 0.6, brightness: 1, alpha: 0.8 }) }));
  }
  field.buffered = true;
  let draws = 0;
  field.firstChild.onDraw = () => {
    draws++;
    return undefined;
  };
  const ball = new Path.Circle({ center: [280, 200], radius: 14, fillColor: new Color('white') });
  const info = readout(stage);
  scope.view.onFrame = (event: { time: number; count: number }) => {
    ball.position = new paper.Point(280 + Math.cos(event.time * 1.1) * 190, 200 + Math.sin(event.time * 1.7) * 130);
    if (info && event.count % 10 === 0) info.textContent = `group.buffered = ${field.buffered}   child onDraw calls: ${draws}`;
  };
  checkbox(stage, 'buffered', true, (v) => (field.buffered = v));
  return stage.dispose;
};

export default mount;
