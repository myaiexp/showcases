// Controls panel: size and share sliders, poll buttons, the explanation
import * as d3 from 'd3';
import { fmt } from './data.ts';
import type { Rect } from './layout.ts';
import { sampleSize, sizePosition } from './poll.ts';

export interface PanelHandlers {
  onN(n: number): void;
  onShare(share: number): void;
  onPoll(times: number): void;
  onReset(): void;
}

export interface Panel {
  /** The panel's height at this width (it lays itself out for the width). */
  measure(width: number): number;
  place(r: Rect): void;
  /** Shows the current n, share (0..1) and explanation. */
  set(n: number, share: number, say: string): void;
}

const SLIDER_STEPS = 1000;

export function createPanel(parent: HTMLElement, h: PanelHandlers): Panel {
  const root = d3.select(parent).append('div').attr('class', 'moe-panel');
  const controls = root.append('div').attr('class', 'moe-controls');

  const field = (label: string) => {
    const f = controls.append('label').attr('class', 'moe-field');
    const head = f.append('span').attr('class', 'moe-fhead');
    head.append('span').attr('class', 'moe-fl').text(label);
    const value = head.append('span').attr('class', 'moe-fv');
    const input = f.append('input').attr('type', 'range').attr('class', 'moe-range');
    return { value, input };
  };
  const size = field('Sample size');
  size.input.attr('min', 0).attr('max', SLIDER_STEPS).attr('step', 1).attr('aria-label', 'Sample size, 10 to 2,000 voters');
  const share = field('True share in favour');
  share.input.attr('min', 20).attr('max', 80).attr('step', 1).attr('aria-label', 'True share in favour, 20 to 80 percent');

  const actions = controls.append('div').attr('class', 'moe-actions');
  const button = (text: string, cls: string, fn: () => void) =>
    actions.append('button').attr('type', 'button').attr('class', `moe-btn ${cls}`).text(text).on('click', fn);
  button('Poll \u00d71', 'primary', () => h.onPoll(1));
  button('Poll \u00d7100', '', () => h.onPoll(100));
  button('Reset', 'quiet', () => h.onReset());
  const say = root.append('p').attr('class', 'moe-say').attr('aria-live', 'polite');

  const fill = (input: typeof size.input): void => {
    const el = input.node()!;
    const t = (Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min));
    el.style.setProperty('--fill', `${(t * 100).toFixed(1)}%`);
  };
  size.input.on('input', function () {
    fill(size.input);
    h.onN(sampleSize(Number((this as HTMLInputElement).value) / SLIDER_STEPS));
  });
  share.input.on('input', function () {
    fill(share.input);
    h.onShare(Number((this as HTMLInputElement).value) / 100);
  });

  const node = root.node()!;
  return {
    measure(width) {
      node.style.width = `${width}px`;
      node.classList.toggle('roomy', width >= 600);
      return node.offsetHeight;
    },
    place(r) {
      node.style.left = `${r.x}px`;
      node.style.top = `${r.y}px`;
      node.style.width = `${r.w}px`;
    },
    set(n, s, text) {
      size.value.text(`n = ${fmt(n)}`);
      share.value.text(`${Math.round(s * 100)}%`);
      // Do not move a slider the reader is dragging: its own value is already what they chose.
      const pos = String(Math.round(sizePosition(n) * SLIDER_STEPS));
      if (document.activeElement !== size.input.node()) size.input.property('value', pos);
      if (document.activeElement !== share.input.node()) share.input.property('value', Math.round(s * 100));
      fill(size.input);
      fill(share.input);
      say.text(text);
    },
  };
}
