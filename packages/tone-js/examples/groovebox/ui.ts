// Groovebox DOM: the panel built once (top bar, tabs, pads, rows, knobs) and its painters
import { BASS, MACROS, PATTERNS, SLOTS, TRACKS, type MacroId } from './data.ts';
import { MAX_DEGREE, STEPS, type Layout, type Pattern, type Song } from './pattern.ts';
import type { Rect } from './view.ts';

export interface Mix {
  /** dB */
  vol: number;
  mute: boolean;
  solo: boolean;
}

export interface Panel {
  root: HTMLElement;
  /** Shows the pattern in `song.slot`, the pad track, the queued slot. */
  paint(song: Song, sel: number): void;
  /** Lights column `step` (or none for -1). */
  setStep(step: number): void;
  paintMix(mix: Mix[], sel: number): void;
  setKnob(id: MacroId, n: number, text: string): void;
  setPlaying(on: boolean): void;
  setLayout(layout: Layout | 'card'): void;
  /** Geometry for the canvas, relative to the root. */
  rects(): { area: Rect; rows: Rect[] };
}

type Attrs = Record<string, string>;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement, attrs: Attrs = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  for (const k in attrs) e.setAttribute(k, attrs[k]!);
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
}
const btn = (cls: string, parent: HTMLElement, attrs: Attrs, text: string): HTMLButtonElement => el('button', cls, parent, { type: 'button', ...attrs }, text);

export function buildPanel(root: HTMLElement, card: boolean): Panel {
  const cellTag = card ? 'span' : 'button';
  const color = (e: HTMLElement, t: number) => e.style.setProperty('--c', TRACKS[t]!.color);

  // Top bar: brand and pattern name, play, slots, tempo readout.
  const top = el('div', 'gb-top', root);
  const brand = el('div', 'gb-brand', top);
  el('span', 'gb-logo', brand, {}, 'Groovebox');
  const pname = el('span', 'gb-pname', brand);
  const play = card ? null : btn('gb-play', top, { 'data-act': 'play', 'aria-label': 'Play' }, 'Play');
  const slotBox = el('div', 'gb-slots', top);
  const slots = SLOTS.map((s, i) => (card ? el('span', 'gb-slot', slotBox, {}, s) : btn('gb-slot', slotBox, { 'data-slot': String(i), 'aria-label': `Pattern ${s}` }, s)));
  const bpm = el('span', 'gb-bpm', top);

  // Narrow full view: track tabs and the pad grid with the chosen track's strip.
  const tabs: HTMLButtonElement[] = [];
  const pads: HTMLElement[] = [];
  const tabBar = el('div', 'gb-tabs', card ? undefined : root);
  const padWrap = el('div', 'gb-deck', card ? undefined : root);
  if (!card) {
    TRACKS.forEach((t, i) => {
      const b = btn('gb-tab', tabBar, { 'data-tab': String(i) }, t.short);
      color(b, i);
      tabs.push(b);
    });
    const padGrid = el('div', 'gb-pads', padWrap);
    for (let s = 0; s < STEPS; s++) {
      const pad = el('button', `gb-cell gb-pad${s % 4 === 0 ? ' beat' : ''}`, padGrid, { type: 'button', 'data-s': String(s), 'aria-label': `Step ${s + 1}` });
      el('i', 'gb-deg', pad);
      pads.push(pad);
    }
  }

  // Rows: one per track, a head (name, mute, solo, volume in the wide view) and 16 cells.
  const rowsEl = el('div', 'gb-rows', root);
  const rowEls: HTMLElement[] = [];
  const names: HTMLElement[] = [];
  const cells: HTMLElement[][] = [];
  const mutes: HTMLElement[] = [];
  const solos: HTMLElement[] = [];
  const vols: HTMLInputElement[] = [];
  TRACKS.forEach((t, i) => {
    const row = el('div', 'gb-row', rowsEl);
    color(row, i);
    rowEls.push(row);
    const head = el('div', 'gb-head', row);
    names.push(el('span', 'gb-name', head, {}, card ? t.short : t.name));
    if (!card) {
      const m = btn('gb-mini', head, { 'data-act': 'mute', 'data-t': String(i), 'aria-label': `Mute ${t.name}` }, 'M');
      const s = btn('gb-mini', head, { 'data-act': 'solo', 'data-t': String(i), 'aria-label': `Solo ${t.name}` }, 'S');
      mutes.push(m);
      solos.push(s);
      vols.push(el('input', 'gb-vol', head, { type: 'range', min: '-24', max: '3', step: '0.5', 'data-vol': String(i), 'aria-label': `${t.name} volume` }));
    }
    const rowCells = el('div', 'gb-cells', row);
    cells.push(
      Array.from({ length: STEPS }, (_, s) => {
        const c = el(cellTag, `gb-cell${s % 4 === 0 ? ' beat' : ''}`, rowCells, { 'data-t': String(i), 'data-s': String(s) });
        if (!card) c.setAttribute('aria-label', `${t.name} step ${s + 1}`);
        if (i === BASS) el('i', 'gb-deg', c);
        return c;
      }),
    );
  });

  // The pad strip (narrow): mute, solo and volume for the chosen track.
  const strip = el('div', 'gb-strip', card ? undefined : padWrap);
  let padMute: HTMLElement | null = null;
  let padSolo: HTMLElement | null = null;
  let padVol: HTMLInputElement | null = null;
  if (!card) {
    padMute = btn('gb-mini', strip, { 'data-act': 'mute', 'data-t': '0', 'aria-label': 'Mute track' }, 'Mute');
    padSolo = btn('gb-mini', strip, { 'data-act': 'solo', 'data-t': '0', 'aria-label': 'Solo track' }, 'Solo');
    padVol = el('input', 'gb-vol', strip, { type: 'range', min: '-24', max: '3', step: '0.5', 'data-vol': '0', 'aria-label': 'Track volume' });
  }

  // Knobs.
  const knobs = new Map<MacroId, { out: HTMLElement; input: HTMLInputElement }>();
  if (!card) {
    const bank = el('div', 'gb-knobs', root);
    for (const m of MACROS) {
      const label = el('label', 'gb-knob', bank);
      el('span', 'gb-kl', label, {}, m.label);
      const out = el('output', 'gb-kv', label);
      const input = el('input', 'gb-fader', label, { type: 'range', min: '0', max: '1000', 'data-macro': m.id, 'aria-label': m.label });
      knobs.set(m.id, { out, input });
    }
  }

  const rel = (e: HTMLElement): Rect => {
    const r = e.getBoundingClientRect();
    const o = root.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };
  let lit = -1;
  const toggle = (e: HTMLElement | null, cls: string, on: boolean) => e?.classList.toggle(cls, on);

  const paintCell = (c: HTMLElement, p: Pattern, t: number, s: number) => {
    c.classList.toggle('on', p.rows[t]![s]!);
    if (t === BASS) c.style.setProperty('--d', String(p.degrees[s]! / MAX_DEGREE));
  };

  return {
    root,
    paint(song, sel) {
      const p = song.patterns[song.slot]!;
      cells.forEach((row, t) => row.forEach((c, s) => paintCell(c, p, t, s)));
      pads.forEach((c, s) => {
        c.dataset.t = String(sel);
        paintCell(c, p, sel, s);
      });
      padWrap.style.setProperty('--c', TRACKS[sel]!.color);
      tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === sel)));
      slots.forEach((b, i) => {
        b.classList.toggle('cur', i === song.slot);
        b.classList.toggle('queued', i === song.queued);
        b.setAttribute('aria-pressed', String(i === song.slot));
      });
      pname.textContent = `${SLOTS[song.slot]} · ${PATTERNS[song.slot]!.name}`;
    },
    setStep(step) {
      if (step === lit) return;
      for (const row of cells) toggle(row[lit] ?? null, 'now', false);
      toggle(pads[lit] ?? null, 'now', false);
      lit = step;
      for (const row of cells) toggle(row[lit] ?? null, 'now', true);
      toggle(pads[lit] ?? null, 'now', true);
    },
    paintMix(mix, sel) {
      const anySolo = mix.some((m) => m.solo);
      mix.forEach((m, i) => {
        mutes[i]?.setAttribute('aria-pressed', String(m.mute));
        solos[i]?.setAttribute('aria-pressed', String(m.solo));
        if (vols[i]) vols[i]!.value = String(m.vol);
        rowEls[i]!.classList.toggle('silent', m.mute || (anySolo && !m.solo));
      });
      const m = mix[sel]!;
      padMute?.setAttribute('aria-pressed', String(m.mute));
      padSolo?.setAttribute('aria-pressed', String(m.solo));
      if (padMute) padMute.dataset.t = String(sel);
      if (padSolo) padSolo.dataset.t = String(sel);
      if (padVol) {
        padVol.value = String(m.vol);
        padVol.dataset.vol = String(sel);
      }
    },
    setKnob(id, n, text) {
      bpm.textContent = id === 'tempo' ? text : bpm.textContent;
      const k = knobs.get(id);
      if (k) {
        k.out.textContent = text;
        k.input.value = String(Math.round(n * 1000));
      }
    },
    setPlaying(on) {
      root.classList.toggle('playing', on);
      if (play) {
        play.textContent = on ? 'Stop' : 'Play';
        play.setAttribute('aria-label', on ? 'Stop' : 'Play');
        play.setAttribute('aria-pressed', String(on));
      }
    },
    setLayout(layout) {
      root.dataset.layout = layout;
      // The narrow overview has room for the short names only.
      if (!card) names.forEach((n, i) => (n.textContent = layout === 'narrow' ? TRACKS[i]!.short : TRACKS[i]!.name));
    },
    rects() {
      return { area: rel(rowsEl), rows: rowEls.map((r) => rel(r)) };
    },
  };
}
