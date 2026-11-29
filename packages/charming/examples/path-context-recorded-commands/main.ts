// pathContext.toArray(): the command list behind a shape, shown next to the shape itself
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const w = stage.preview ? 130 : 320;
  const h = stage.height;
  const renderer = stage.own(cm.canvas({ width: w, height: h, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const text = document.createElement('pre');
  text.style.cssText = `margin:0;font:${stage.preview ? 9 : 12}px/1.5 ui-monospace,monospace;color:#9aa4b2;width:${stage.preview ? 140 : 300}px;overflow:hidden`;
  const wrap = document.createElement('div');
  wrap.style.cssText = `display:flex;gap:10px;align-items:center;height:${h}px`;
  wrap.append(renderer.node(), text);
  stage.show(wrap);

  const bw = w * 0.8;
  const bh = h * (stage.preview ? 0.36 : 0.4);
  const x = (w - bw) / 2;
  const y = (h - bh) / 2;

  stage.loop((t) => {
    const r = ((Math.sin(t * 1.4) + 1) / 2) * (bh / 2);
    const context = cm.pathContext();
    // A rounded rectangle: four arcTo calls between the corners.
    context.moveTo(x + r, y);
    context.arcTo(x + bw, y, x + bw, y + bh, r);
    context.arcTo(x + bw, y + bh, x, y + bh, r);
    context.arcTo(x, y + bh, x, y, r);
    context.arcTo(x, y, x + bw, y, r);
    context.closePath();
    const d = context.toArray();

    // d is an array: a bare array option is read per datum, so an accessor returns it whole.
    root.append(cm.clear, { fill: '#0d0f14' });
    root.append(cm.path, { d: () => d, fill: '#3a1d5c', stroke: '#ffd166', strokeWidth: 2.5 });
    root.render();
    text.textContent = d.map((c) => `[${c.map((v) => (typeof v === 'number' ? Math.round(v) : `"${v}"`)).join(', ')}]`).join('\n');
  }, stage.preview ? 15 : 30);

  return stage.dispose;
};

export default mount;
