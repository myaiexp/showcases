// cm.polygon, point form: the group's data is the corner list
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let sides = 3;
  let manual = false;
  slider(stage, 'sides', 3, 12, 1, sides, (v) => {
    sides = v;
    manual = true;
  });
  stage.every(900, () => {
    if (!manual) sides = sides >= 9 ? 3 : sides + 1;
  });
  const R = Math.min(width, height) * 0.38;

  stage.loop((t) => {
    const corners = Array.from({ length: sides }, (_, i) => (i / sides) * Math.PI * 2 + t * 0.5);
    root.append(cm.clear, { fill: INK });
    root.data(corners).append(cm.polygon, {
      x: (a) => width / 2 + Math.cos(a) * R,
      y: (a) => height / 2 + Math.sin(a) * R,
      fill: `hsl(${sides * 28}, 75%, 60%)`,
      fillOpacity: 0.8,
      stroke: '#e6edf3',
      strokeWidth: 3,
    });
    root.append(cm.text, { text: `${sides} points`, x: width / 2, y: height / 2, fill: INK, fontSize: stage.preview ? 14 : 22, fontFamily: 'monospace', textAlign: 'center', textBaseline: 'middle' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
