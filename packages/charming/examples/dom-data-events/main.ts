// Listeners on data-bound elements get (event, node, d, i, array)
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Click a circle.' });
  const { width, height } = stage;
  const write = log(stage, 5);
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  let picked = -1;

  const render = (): void => {
    holder.replaceChildren(cm.svg`<svg ${{ width, height }}>
      <circle ${{
        data: COLORS,
        cx: (_: string, i: number) => ((i + 0.5) / COLORS.length) * width,
        cy: height / 2,
        r: (_: string, i: number) => (i === picked ? Math.min(width / 14, 36) : Math.min(width / 18, 28)),
        fill: (d: string) => d,
        stroke: (_: string, i: number) => (i === picked ? 'white' : 'none'),
        stroke_width: 3,
        style_cursor: 'pointer',
        onclick: (_event: Event, _node: Element, d: string, i: number, array: string[]) => {
          picked = i;
          const text = `Item ${i} of ${array.length} is ${d}`;
          write(text);
          stage.say(text);
          render();
        },
      }}/>
    </svg>`);
  };
  render();

  // Cards have no pointer: click a circle every second.
  if (stage.preview) {
    stage.every(1000, () => {
      const circles = holder.querySelectorAll('circle');
      circles[Math.floor(Math.random() * circles.length)]?.dispatchEvent(new MouseEvent('click'));
    });
  }

  return stage.dispose;
};

export default mount;
