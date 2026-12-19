// Palette Lab: builds the panel DOM once, for the full view or the card
import { COPY } from './data.ts';

export type BodyName = 'edit' | 'ramp' | 'chart' | 'vision' | 'contrast' | 'map' | 'vol';

export interface Panels {
  /** The measured, canvas-holding body of each panel that exists. */
  bodies: Partial<Record<BodyName, HTMLElement>>;
  /** Caption of the editor, the lightness chart's sentence, the card title (those that exist). */
  editorCap?: HTMLElement;
  hint?: HTMLElement;
  sentence?: HTMLElement;
  title?: HTMLElement;
  spaceNote?: HTMLElement;
  /** Hosts for the controls (full view only). */
  hosts: Partial<Record<'presets' | 'points' | 'space' | 'gamma' | 'shape' | 'code', HTMLElement>>;
}

function add(parent: HTMLElement, tag: string, cls: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

/** A panel: an optional caption above a body that CSS sizes. */
function panel(parent: HTMLElement, cls: string, caption: string | null): { sec: HTMLElement; cap: HTMLElement | null; body: HTMLElement } {
  const sec = add(parent, 'section', `pl-sec ${cls}`);
  const cap = caption === null ? null : add(sec, 'h2', 'pl-cap', caption);
  return { sec, cap, body: add(sec, 'div', 'pl-body') };
}

export function buildPanels(root: HTMLElement, preview: boolean): Panels {
  const out: Panels = { bodies: {}, hosts: {} };
  if (preview) {
    root.classList.add('pl-card');
    const left = add(root, 'div', 'pl-l');
    const right = add(root, 'div', 'pl-r');
    out.title = add(left, 'div', 'pl-title-line');
    out.bodies.edit = panel(left, 'pl-edit', null).body;
    out.bodies.ramp = panel(left, 'pl-ramp', null).body;
    out.bodies.map = panel(right, 'pl-map', null).body;
    out.bodies.chart = panel(right, 'pl-chart-sec', null).body;
    return out;
  }
  const a = add(root, 'div', 'pl-a');
  const b = add(root, 'div', 'pl-b');
  const c = add(root, 'div', 'pl-c');

  const head = add(a, 'header', 'pl-head');
  add(head, 'h1', 'pl-title', COPY.title);
  add(head, 'p', 'pl-lede', COPY.lede);
  const pre = add(a, 'section', 'pl-sec pl-presets');
  add(pre, 'h2', 'pl-cap', COPY.from);
  out.hosts.presets = add(pre, 'div', 'pl-chips');
  const ed = panel(a, 'pl-edit', COPY.editor);
  out.editorCap = ed.cap ?? undefined;
  out.bodies.edit = ed.body;
  out.hint = add(ed.sec, 'p', 'pl-hint', COPY.editorHint);
  out.hosts.points = add(a, 'section', 'pl-sec pl-pts');
  const space = add(a, 'section', 'pl-sec pl-space');
  out.hosts.space = space;
  out.spaceNote = add(space, 'p', 'pl-space-note');
  out.hosts.gamma = add(a, 'section', 'pl-sec pl-gam');
  out.hosts.shape = add(a, 'section', 'pl-sec pl-shape');

  out.bodies.ramp = panel(b, 'pl-ramp', COPY.ramp).body;
  const chart = panel(b, 'pl-chart-sec', COPY.chart);
  out.bodies.chart = chart.body;
  out.sentence = add(chart.sec, 'p', 'pl-sentence');
  out.bodies.vision = panel(b, 'pl-vis', COPY.vision).body;
  out.bodies.contrast = panel(b, 'pl-con', COPY.contrast).body;

  out.bodies.map = panel(c, 'pl-map', COPY.map).body;
  out.bodies.vol = panel(c, 'pl-vol', COPY.volcano).body;
  const code = add(c, 'section', 'pl-sec pl-codes');
  add(code, 'h2', 'pl-cap', COPY.code);
  out.hosts.code = add(code, 'div', 'pl-codebox');
  return out;
}
