// cm.mapAttrs: an inferred domain stretches to the data, a given domain keeps true sizes
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { checkbox } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const N = stage.preview ? 7 : 11;
  const items = Array.from({ length: N }, (_, i) => i);
  let fixed = false;
  const set = (v: boolean): void => {
    fixed = v;
  };
  const box = checkbox(stage, 'domain: [0, 100]', fixed, set);
  stage.every(2500, () => {
    set(!fixed);
    if (box) box.checked = fixed;
  });

  stage.loop((t) => {
    // Values stay between 20 and 60, so a fixed [0, 100] domain leaves headroom.
    const value = (i: number): number => 40 + 20 * Math.sin(t * 0.9 + i * 0.8);
    root.append(cm.clear, { fill: INK });
    root
      .data(items)
      .append(cm.circle, { x: (i) => width * ((i + 0.5) / N), y: height * 0.45, r: value, fill: value })
      .transform(cm.mapAttrs, {
        r: { range: [3, Math.min(width / N / 2 - 2, 60)], ...(fixed ? { domain: [0, 100] } : {}) },
        fill: { interpolate: (v: number) => `hsl(${200 - v * 150}, 80%, 62%)`, ...(fixed ? { domain: [0, 100] } : {}) },
      });
    root.append(cm.text, {
      text: fixed ? 'domain: [0, 100]  values 20..60 stay mid-range' : 'domain inferred  min and max fill the range',
      x: width / 2,
      y: height * 0.86,
      fill: '#c9d1d9',
      fontSize: stage.preview ? 10 : 14,
      fontFamily: 'monospace',
      textAlign: 'center',
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
