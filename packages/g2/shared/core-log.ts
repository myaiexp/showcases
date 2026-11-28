// A small event log for the G2 core examples: a readout under the chart, or an overlay in a card
import type { Stage } from './stage.ts';
import { readout } from './controls.ts';

export interface Log {
  /** Adds a line; only the last `keep` lines stay. */
  add(line: string): void;
  /** Replaces the whole text. */
  set(text: string): void;
}

export function createLog(stage: Stage, keep = 8): Log {
  const lines: string[] = [];
  let target: HTMLElement;
  if (stage.preview) {
    const over = document.createElement('div');
    over.style.cssText =
      'position:absolute;left:8px;bottom:6px;right:8px;font:10px/1.35 monospace;color:#9aa;white-space:pre;overflow:hidden;pointer-events:none;';
    stage.container.append(over);
    stage.onCleanup(() => over.remove());
    target = over;
  } else {
    const pre = readout(stage.container.parentElement ?? stage.container);
    stage.onCleanup(() => pre.remove());
    target = pre;
  }
  const show = (): void => {
    target.textContent = lines.join('\n');
  };
  return {
    add(line) {
      lines.push(line);
      if (lines.length > (stage.preview ? Math.min(keep, 3) : keep)) lines.shift();
      show();
    },
    set(text) {
      lines.length = 0;
      lines.push(...text.split('\n'));
      show();
    },
  };
}
