// renderer.toString(): the canvas grid read back as text, beside the canvas itself
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const fontSize = stage.preview ? 8 : 14;
  const cols = stage.preview ? 22 : 30;
  const rows = stage.preview ? 12 : 14;
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);

  const text = document.createElement('pre');
  text.style.cssText = `margin:0;padding:0;font:${fontSize}px/${renderer._props.cellHeight}px ui-monospace,monospace;color:#9aa4b2;background:#10131c`;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;gap:14px;align-items:flex-start';
  wrap.append(renderer.node(), text);
  stage.show(wrap);

  const xs = Array.from({ length: cols }, (_, i) => i);

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#10131c' });
    root.data(xs).append(cm.point, {
      x: (i: number) => i,
      y: (i: number) => rows / 2 + Math.sin(i * 0.4 - t * 3) * (rows / 2 - 2),
      stroke: (i: number) => ({ ch: '*', fg: `hsl(${i * 10 + t * 60}, 90%, 65%)` }),
    });
    root.render();
    text.textContent = renderer.toString();
  }, 12);

  return stage.dispose;
};

export default mount;
