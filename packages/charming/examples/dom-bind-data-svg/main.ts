// data: [...] makes one element per datum; constants are shared, functions run per datum
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  const n = stage.preview ? 18 : 30;
  const data = Array.from({ length: n }, (_, i) => i);

  stage.loop((t) => {
    holder.replaceChildren(cm.svg`<svg ${{ width, height }}>
      <circle ${{
        data,
        fill_opacity: 0.8, // constant: every circle gets it
        stroke: 'white', // constant
        stroke_width: 1,
        cx: (d: number) => ((d + 0.5) / n) * width, // function: evaluated per datum
        cy: (d: number) => height / 2 + Math.sin(d * 0.4 + t * 2) * height * 0.3,
        r: (d: number) => 6 + 5 * Math.sin(d * 0.7 - t * 3),
        fill: (d: number) => `hsl(${(d / n) * 300 + t * 40}, 85%, 60%)`,
      }}/>
    </svg>`);
  }, stage.preview ? 15 : 30);

  return stage.dispose;
};

export default mount;
