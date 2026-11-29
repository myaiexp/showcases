// Children as nodes and arrays: nested arrays are flattened, falsy entries filtered out
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ITEMS = ['Apples', 'Bread', 'Cheese', 'Dates', 'Eggs'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;align-items:center;justify-content:center;color:#e6edf3;font:15px/1.5 system-ui,sans-serif;overflow:hidden`;
  stage.show(holder);

  const row = (name: string, i: number): HTMLElement =>
    cm.html`<li ${{ style_padding: '2px 0', style_color: `hsl(${i * 60 + 160}, 80%, 70%)` }}>${name}</li>`;

  let tick = 0;
  const render = (): void => {
    // Which items are shown this round: false and null are filtered out, not rendered.
    const on = ITEMS.map((_, i) => (i + tick) % 5 !== 0 && (i * 3 + tick) % 4 !== 0);
    const badge = cm.svg`<svg ${{ width: 22, height: 22, style_vertical_align: 'middle', style_margin_right: '8px' }}>
      <circle ${{ cx: 11, cy: 11, r: 9, fill: '#ffd166' }}/>
    </svg>`;
    const list = cm.html`<ul ${{ style_margin: '0', style_padding_left: '22px', style_min_width: '170px' }}>${[
      [null, undefined, false], // skipped: null, undefined and false (0 is not: it prints "0")
      ITEMS.map((name, i) => on[i] && row(name, i)),
      [on.every((v) => !v) && cm.html`<li>(nothing)</li>`],
    ]}</ul>`;
    const card = cm.html`<div ${{ style_display: 'flex', style_align_items: 'center', style_gap: '16px' }}>${[badge, list]}</div>`;
    holder.replaceChildren(card);
    stage.say(`shown: ${on.filter(Boolean).length} of ${ITEMS.length}`);
  };
  render();
  stage.every(1000, () => {
    tick++;
    render();
  });

  return stage.dispose;
};

export default mount;
