// context2d dpr: identical drawing code, three backing-store densities, magnified to compare
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 330 });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;display:flex;gap:10px;justify-content:center;align-items:flex-start`;
  stage.show(holder);

  const size = 64; // CSS pixels the drawing is written for
  const shown = Math.floor(Math.min(stage.width / 3 - 10, 200)); // CSS pixels it is displayed at
  const panes = [1, 2, 4].map((dpr) => {
    // The context is already scaled by dpr: the drawing below is always in 0..64.
    const context = cm.context2d({ width: size, height: size, dpr });
    context.canvas.style.cssText = `width:${shown}px;height:${shown}px;image-rendering:pixelated;background:#10131c`;
    const label = document.createElement('div');
    label.style.cssText = 'font:11px/1.4 ui-monospace,monospace;color:#9aa4b2;text-align:center';
    label.textContent = `dpr ${dpr}\n${context.canvas.width}px`;
    label.style.whiteSpace = 'pre';
    const col = document.createElement('div');
    col.style.cssText = 'display:flex;flex-direction:column;gap:6px;align-items:center';
    col.append(context.canvas, label);
    holder.append(col);
    return context;
  });

  stage.loop((t) => {
    for (const context of panes) {
      context.clearRect(0, 0, size, size);
      context.strokeStyle = '#7fe7ff';
      context.lineWidth = 1;
      cm.strokeCircle(context, 32, 32, 26);
      context.strokeStyle = '#ffd166';
      cm.strokeLine(context, 32, 32, 32 + Math.cos(t) * 26, 32 + Math.sin(t) * 26);
      context.fillStyle = '#ff8fab';
      cm.fillCircle(context, 32 + Math.cos(t) * 26, 32 + Math.sin(t) * 26, 3);
    }
  });

  return stage.dispose;
};

export default mount;
