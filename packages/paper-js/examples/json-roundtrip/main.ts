// Project: exportJSON and importJSON copy an item exactly, here rebuilt every half second
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: the live group. Right: group.exportJSON() read back with importJSON into a second group, shifted to the right.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color } = paper;

  const source = new Group();
  const star = new Path.Star({ center: [140, 200], points: 7, radius1: 40, radius2: 100, fillColor: new Color('#ff8fb1'), strokeColor: new Color('white'), strokeWidth: 3 });
  const ring = new Path.Circle({ center: [140, 200], radius: 120, strokeColor: new Color('#7cc4ff'), strokeWidth: 4, dashArray: [10, 8] });
  source.addChildren([ring, star]);
  const copy = new Group();
  const info = readout(stage);
  scope.view.onFrame = (event: { time: number; count: number }) => {
    star.rotate(1.5);
    star.fillColor = new Color({ hue: 330 + Math.sin(event.time) * 40, saturation: 0.55, brightness: 1 });
    if (event.count % 10) return;
    const json = source.exportJSON() as string;
    copy.removeChildren();
    copy.importJSON(json);
    copy.position = new paper.Point(420, 200);
    if (info) info.textContent = `${json.length} characters of JSON\n${json.slice(0, 300)}…`;
  };
  return stage.dispose;
};

export default mount;
