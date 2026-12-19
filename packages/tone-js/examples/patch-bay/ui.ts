// The rack's DOM: nine modules with jacks, knobs and scopes, a patch panel and the key strip
import { KEYS, keySpan } from './keys.ts';
import { fmtValue, MODULES, toPos, toValue, type Ctl, type ModuleDef, type ModuleId, type RangeCtl } from './modules.ts';
import type { Pt } from './cables.ts';
import type { Preset } from './data.ts';

export interface Rack {
  root: HTMLElement;
  scroller: HTMLElement;
  rack: HTMLElement;
  deck: HTMLElement;
  strip: HTMLElement;
  jacks: ReadonlyMap<string, HTMLButtonElement>;
  scopes: ReadonlyMap<ModuleId, HTMLCanvasElement>;
  /** Shows a knob's value on its slider and readout. */
  setKnob(key: string, v: number | string): void;
  setPreset(i: number): void;
  setPressed(keys: ReadonlySet<number>): void;
  setOctave(shift: number): void;
  setCount(n: number): void;
  /** Centre of every jack's dot, in the rack's own coordinates. */
  measure(): Map<string, Pt>;
  fadePrompt(): void;
  hooks: Hooks;
}

export interface Hooks {
  knob(key: string, v: number | string): void;
  preset(i: number): void;
  clear(): void;
  octave(delta: number): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.append(e);
  return e;
}

function jack(parent: HTMLElement, id: string, dir: 'in' | 'out', label: string): HTMLButtonElement {
  const b = el('button', 'pb-jack', parent);
  b.type = 'button';
  b.dataset.jack = id;
  b.dataset.dir = dir;
  b.setAttribute('aria-label', `${label} ${dir === 'out' ? 'output' : 'input'} jack`);
  el('span', 'pb-dot', b);
  return b;
}

/** One slider row: label, readout and a slider over positions 0..n. */
function rangeRow(parent: HTMLElement, c: RangeCtl, key: string, label: string, hooks: Hooks, sync: Map<string, (v: number | string) => void>): void {
  const row = el('label', 'pb-row', parent);
  el('span', 'pb-lab', row, label);
  const out = el('output', 'pb-val', row);
  const input = el('input', '', row);
  const n = c.log ? 200 : Math.max(1, Math.round((c.max - c.min) / c.step));
  input.type = 'range';
  input.min = '0';
  input.max = String(n);
  input.step = '1';
  input.setAttribute('aria-label', `${label} ${key}`);
  input.addEventListener('input', () => {
    const v = toValue(c, Number(input.value) / n);
    out.textContent = fmtValue(c, v);
    hooks.knob(key, v);
  });
  sync.set(key, (v) => {
    input.value = String(Math.round(toPos(c, Number(v)) * n));
    out.textContent = fmtValue(c, Number(v));
  });
}

function pickRow(parent: HTMLElement, c: Extract<Ctl, { kind: 'pick' }>, key: string, hooks: Hooks, sync: Map<string, (v: number | string) => void>): void {
  const b = el('button', 'pb-pick', parent);
  b.type = 'button';
  let at = 0;
  const show = (v: string): void => {
    at = Math.max(0, c.options.indexOf(v));
    b.replaceChildren();
    el('span', 'pb-lab', b, c.label);
    el('span', 'pb-val', b, fmtValue(c, c.options[at]!));
  };
  b.addEventListener('click', () => {
    const v = c.options[(at + 1) % c.options.length]!;
    show(v);
    hooks.knob(key, v);
  });
  sync.set(key, (v) => show(String(v)));
}

function moduleEl(m: ModuleDef, parent: HTMLElement, o: Built, hooks: Hooks): void {
  const sec = el('section', 'pb-mod', parent);
  sec.dataset.m = m.id;
  sec.style.setProperty('--c', m.color);
  const head = el('header', 'pb-head', sec);
  el('h3', 'pb-title', head, m.title);
  if (m.hasOut) o.jacks.set(`${m.id}.out`, jack(head, `${m.id}.out`, 'out', m.title));
  o.scopes.set(m.id, el('canvas', 'pb-scope', sec));
  const amountIds = new Set(m.inputs.filter((i) => i.cv).map((i) => i.id));
  const ctls = el('div', 'pb-ctls', sec);
  for (const c of m.controls) {
    if (amountIds.has(c.id)) continue;
    const key = `${m.id}.${c.id}`;
    if (c.kind === 'pick') pickRow(ctls, c, key, hooks, o.sync);
    else rangeRow(ctls, c, key, c.label, hooks, o.sync);
  }
  const ins = el('div', 'pb-ins', sec);
  for (const i of m.inputs) {
    const row = el('div', i.cv ? 'pb-in pb-cv' : 'pb-in', ins);
    o.jacks.set(`${m.id}.${i.id}`, jack(row, `${m.id}.${i.id}`, 'in', `${m.title} ${i.id}`));
    const amount = i.cv ? (m.controls.find((c) => c.id === i.id) as RangeCtl) : null;
    if (amount) rangeRow(row, amount, `${m.id}.${i.id}`, i.label, hooks, o.sync);
    else el('span', 'pb-jl', row, i.label);
  }
}

interface Built {
  jacks: Map<string, HTMLButtonElement>;
  scopes: Map<ModuleId, HTMLCanvasElement>;
  sync: Map<string, (v: number | string) => void>;
}

/** Builds the whole rack into `host`. In a card (`preview`) it is drawn without knobs and takes no input. */
export function buildRack(host: HTMLElement, preview: boolean, presets: readonly Preset[], hooks: Hooks): Rack {
  const root = el('div', preview ? 'pb-root pb-card' : 'pb-root', host);
  if (!preview) root.tabIndex = 0;
  const scroller = el('div', 'pb-scroll', root);
  const rack = el('div', 'pb-rack', scroller);
  const built: Built = { jacks: new Map(), scopes: new Map(), sync: new Map() };
  for (const m of MODULES) moduleEl(m, rack, built, hooks);

  const presetBtns: HTMLButtonElement[] = [];
  let count: HTMLElement | null = null;
  let octLabel: HTMLElement | null = null;
  if (!preview) {
    const panel = el('section', 'pb-mod pb-patch', rack);
    panel.style.setProperty('--c', '#f5f0e0');
    el('h3', 'pb-title', el('header', 'pb-head', panel), 'PATCH');
    const list = el('div', 'pb-presets', panel);
    presets.forEach((p, i) => {
      const b = el('button', 'pb-preset', list, p.name);
      b.type = 'button';
      b.title = p.blurb;
      b.addEventListener('click', () => hooks.preset(i));
      presetBtns.push(b);
    });
    const octs = el('div', 'pb-octs', panel);
    const oct = (d: number, text: string): void => {
      const b = el('button', 'pb-oct', octs, text);
      b.type = 'button';
      b.setAttribute('aria-label', d < 0 ? 'octave down' : 'octave up');
      b.addEventListener('click', () => hooks.octave(d));
      if (d < 0) octLabel = el('span', 'pb-octave', octs);
    };
    oct(-1, '-');
    oct(1, '+');
    const clear = el('button', 'pb-clear', panel, 'pull all cables');
    clear.type = 'button';
    clear.addEventListener('click', () => hooks.clear());
    count = el('p', 'pb-count', panel);
    el('p', 'pb-hint', panel, 'Drag from a jack to another to patch. Tap a cable or its plug to pull it out.');
  }

  const deck = el('div', 'pb-deck', root);
  const strip = el('div', 'pb-strip', deck);
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'keys: A W S E D F T G Y H U J K');
  const keyEls: HTMLElement[] = [];
  for (let k = 0; k < KEYS; k++) {
    const s = keySpan(k);
    const e = el('div', s.black ? 'pb-key pb-black' : 'pb-key', strip);
    e.style.left = `${s.x * 100}%`;
    e.style.width = `${s.w * 100}%`;
    keyEls.push(e);
  }
  const prompt = el('p', 'pb-prompt', strip, 'touch the keys, slide across them');

  return {
    root, scroller, rack, deck, strip, hooks,
    jacks: built.jacks,
    scopes: built.scopes,
    setKnob: (key, v) => built.sync.get(key)?.(v),
    setPreset: (i) => presetBtns.forEach((b, j) => b.classList.toggle('pb-on', i === j)),
    setPressed: (keys) => keyEls.forEach((e, k) => e.classList.toggle('pb-down', keys.has(k))),
    setOctave(shift) {
      if (octLabel) (octLabel as HTMLElement).textContent = shift === 0 ? 'oct 0' : `oct ${shift > 0 ? '+' : ''}${shift}`;
    },
    setCount(n) {
      if (count) count.textContent = n === 0 ? 'no cables patched' : `${n} cable${n === 1 ? '' : 's'} patched`;
    },
    measure() {
      const r = rack.getBoundingClientRect();
      const out = new Map<string, Pt>();
      for (const [id, b] of built.jacks) {
        const d = b.firstElementChild!.getBoundingClientRect();
        out.set(id, { x: d.left + d.width / 2 - r.left, y: d.top + d.height / 2 - r.top });
      }
      return out;
    },
    fadePrompt: () => prompt.classList.add('pb-gone'),
  };
}
