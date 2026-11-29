// clearPrepareCache: the first layout measures the text, the second reuses the memo
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Measuring text is the slow part of laying it out, so Charming remembers it. '.repeat(30);

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  await loadInter();
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:0 18px;box-sizing:border-box;color:#e6edf3;font:13px/1.4 ui-monospace,monospace`;
  stage.show(holder);

  const bar = (label: string, color: string): { set(ms: number, max: number): void } => {
    const row = document.createElement('div');
    const name = document.createElement('div');
    const track = document.createElement('div');
    const fill = document.createElement('div');
    track.style.cssText = 'height:18px;background:#1b2030;border-radius:4px;overflow:hidden;margin-top:4px';
    fill.style.cssText = `height:100%;width:0;background:${color};transition:width .3s`;
    track.append(fill);
    row.append(name, track);
    holder.append(row);
    return {
      set(ms, max) {
        name.textContent = `${label}: ${ms.toFixed(1)} ms`;
        fill.style.width = `${Math.min(100, (ms / max) * 100)}%`;
      },
    };
  };
  const cold = bar('after clearPrepareCache()  (measures the text)', '#ff8fab');
  const warm = bar('second layout, new path  (reuses the memo)', '#06d6a0');

  const run = (): void => {
    cm.clearPrepareCache(); // forget every measured string
    const size = Math.round(stage.width * 0.3 + Math.random() * 40);
    const layout = (r: number): void => {
      cm.layoutTextInPath({ text: TEXT, path: cm.pathCircle(size * 2, size * 2, r), fontSize: 12, fontFamily: INTER });
    };
    const t0 = performance.now();
    layout(size);
    const t1 = performance.now();
    layout(size * 0.9);
    const t2 = performance.now();
    const max = Math.max(t1 - t0, t2 - t1, 1);
    cold.set(t1 - t0, max);
    warm.set(t2 - t1, max);
  };
  run();
  stage.every(2500, run);
  button(stage, 'clear cache and measure', run);

  return stage.dispose;
};

export default mount;
