// HTML parts: headline, sentence, segmented controls, reset button
import * as d3 from 'd3';
import { METHODS, type Method } from './apportion.ts';
import { HEADLINE, METHOD_LABELS, METHOD_NOTES } from './data.ts';
import { PLANS } from './districts.ts';
import type { Box } from './layout.ts';

export interface Controls {
  setMethod(m: Method): void;
  setPlan(i: number): void;
  setSays(text: string): void;
  /** Positions every part; `reset` sits at the right end of `barTitle`. */
  place(parts: { head: Box; says: Box; method: Box; plan: Box; barTitle: Box }, scale: 'wide' | 'stacked'): void;
}

interface Handlers {
  onMethod(m: Method): void;
  onPlan(i: number): void;
  onReset(): void;
}

function put(node: HTMLElement | null, b: Box): void {
  if (!node) return;
  Object.assign(node.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
}

type Div = d3.Selection<HTMLDivElement, unknown, null, undefined>;

/** A labelled segmented control: radio buttons in a track. */
function segmented<T>(
  root: Div,
  label: string,
  items: { value: T; text: string; hint?: string }[],
  onPick: (v: T) => void,
): { box: d3.Selection<HTMLDivElement, unknown, null, undefined>; select(v: T): void } {
  const box = root.append('div').attr('class', 'vs-seg').attr('role', 'radiogroup').attr('aria-label', label);
  box.append('span').attr('class', 'vs-seg-cap').text(label);
  const track = box.append('div').attr('class', 'vs-seg-track');
  const buttons = track
    .selectAll<HTMLButtonElement, (typeof items)[number]>('button')
    .data(items)
    .join('button')
    .attr('type', 'button')
    .attr('role', 'radio')
    .attr('title', (d) => d.hint ?? null)
    .text((d) => d.text)
    .on('click', (_, d) => onPick(d.value));
  return { box, select: (v) => buttons.attr('aria-checked', (d) => String(d.value === v)) };
}

export function createControls(root: HTMLElement, handlers: Handlers): Controls {
  const ui = d3.select(root).append('div').attr('class', 'vs-ui');
  const head = ui.append('h2').attr('class', 'vs-head').text(HEADLINE);
  const says = ui.append('p').attr('class', 'vs-says').attr('aria-live', 'polite');
  const method = segmented<Method>(
    ui,
    'Method',
    METHODS.map((m) => ({ value: m, text: METHOD_LABELS[m], hint: METHOD_NOTES[m] })),
    handlers.onMethod,
  );
  const plan = segmented<number>(
    ui,
    'Districts',
    PLANS.map((p, i) => ({ value: i, text: p.label, hint: p.caption })),
    handlers.onPlan,
  );
  const reset = ui.append('button').attr('class', 'vs-reset').attr('type', 'button').text('Reset votes').on('click', handlers.onReset);

  return {
    setMethod: (m) => method.select(m),
    setPlan: (i) => plan.select(i),
    setSays: (text) => void says.text(text),
    place(p, scale) {
      ui.attr('data-scale', scale);
      put(head.node(), p.head);
      put(says.node(), p.says);
      put(method.box.node(), p.method);
      put(plan.box.node(), p.plan);
      put(reset.node(), { x: p.barTitle.x + p.barTitle.w - 96, y: p.barTitle.y, w: 96, h: Math.max(36, p.barTitle.h) });
    },
  };
}
