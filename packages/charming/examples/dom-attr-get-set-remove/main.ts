// cm.attr: read, write and remove attributes, styles and listeners on an existing node
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Step through the calls. While onclick is set, click the box.' });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;flex-direction:${stage.preview ? 'column' : 'row'};align-items:center;justify-content:center;gap:${stage.preview ? 8 : 22}px;overflow:hidden`;
  stage.show(holder);

  const box = cm.html`<div ${{
    id: 'title',
    style_background: '#4cc9f0',
    style_width: stage.preview ? '56px' : '120px',
    style_height: stage.preview ? '56px' : '120px',
    style_border_radius: '12px',
    style_display: 'flex',
    style_align_items: 'center',
    style_justify_content: 'center',
    style_color: '#0d0f14',
    style_font: '700 20px system-ui',
  }}>box</div>`;
  const list = document.createElement('div');
  list.style.cssText = `font:${stage.preview ? 10 : 12}px/1.6 ui-monospace,monospace;color:#9aa4b2;white-space:pre;min-width:${stage.preview ? 0 : 180}px`;
  holder.append(box, list);

  let clicks = 0;
  const steps: [string, () => unknown][] = [
    ["cm.attr(box, 'id')", () => cm.attr(box, 'id')],
    ["cm.attr(box, 'style-background')", () => cm.attr(box, 'style-background')],
    ["cm.attr(box, 'style-background', 'tomato')", () => cm.attr(box, 'style-background', 'tomato')],
    ["cm.attr(box, 'class', 'selected')", () => cm.attr(box, 'class', 'selected')],
    ["cm.attr(box, 'onclick', fn)", () => cm.attr(box, 'onclick', () => (box.textContent = `${++clicks} click${clicks > 1 ? 's' : ''}`))],
    ["cm.attr(box, 'onclick', null)", () => cm.attr(box, 'onclick', null)],
    ["cm.attr(box, 'style-background', null)", () => cm.attr(box, 'style-background', null)],
    ["cm.attr(box, 'class', null)", () => cm.attr(box, 'class', null)],
  ];
  const done: string[] = [];
  let n = 0;
  const next = (): void => {
    if (n % steps.length === 0) {
      done.length = 0;
      cm.attr(box, 'style-background', '#4cc9f0');
      box.textContent = 'box';
    }
    const [code, run] = steps[n % steps.length]!;
    const result = run();
    done.push(`${code}${result === undefined ? '' : `  → ${JSON.stringify(result)}`}`);
    if (done.length > (stage.preview ? 5 : 8)) done.shift();
    list.textContent = done.join('\n');
    n++;
  };
  next();
  stage.every(stage.preview ? 1100 : 2000, next);
  button(stage, 'next call', next);

  return stage.dispose;
};

export default mount;
