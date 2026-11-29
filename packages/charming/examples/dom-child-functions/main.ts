// Inside <g data=...>: attribute functions read the datum, and ${(d, i) => node} builds children
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['north', 'east', 'south', 'west', 'up', 'down'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  const rowH = (height - 20) / NAMES.length;

  stage.loop((t) => {
    const items = NAMES.map((name, i) => ({ name, value: 0.5 + 0.45 * Math.sin(t * 1.5 + i * 1.1), hue: i * 55 + 170 }));
    holder.replaceChildren(cm.svg`<svg ${{ width, height }}>
      <g ${{ data: items, transform: (_: unknown, i: number) => `translate(86, ${10 + i * rowH})` }}>
        <rect ${{
          height: rowH - 8,
          rx: 4,
          width: (d: (typeof items)[number]) => d.value * (width - 110), // reads the <g>'s datum
          fill: (d: (typeof items)[number]) => `hsl(${d.hue}, 75%, 60%)`,
        }}/>
        ${(d: (typeof items)[number], i: number) => cm.svg`<text ${{
          x: -8,
          y: (rowH - 8) / 2,
          text_anchor: 'end',
          dominant_baseline: 'central',
          fill: '#c9d1d9',
          font_size: 13,
        }}>${`${i + 1}. ${d.name}`}</text>`}
      </g>
    </svg>`);
  }, stage.preview ? 15 : 30);

  return stage.dispose;
};

export default mount;
