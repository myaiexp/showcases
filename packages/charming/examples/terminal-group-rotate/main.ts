// Terminal groups: translate and rotate cells around a pivot, once per datum
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const renderer = stage.own(cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 9 : 14 }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const arms = Array.from({ length: 8 }, (_, i) => i);
  const len = Math.min(cols / 2 - 2, rows - 3);

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#10131c' });
    root
      .data(arms)
      .append(cm.group, { x: cols / 2, y: rows / 2, rotate: (i: number) => (i / 8) * Math.PI * 2 + t * 0.5 })
      .append(cm.link, { x: 2, y: 0, x1: len * (0.6 + 0.4 * Math.sin(t)), y1: 0, stroke: { ch: '=', fg: '#4cc9f0' } })
      .append(cm.point, { x: len, y: 0, stroke: { ch: '@', fg: '#ffd166' } });
    root.append(cm.point, { x: cols / 2, y: rows / 2, stroke: { ch: 'O', fg: '#ff4d6d' } });
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;
