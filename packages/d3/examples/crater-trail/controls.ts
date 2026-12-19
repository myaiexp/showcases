// HTML pieces: stats row, side panel with presets, map captions
import * as d3 from 'd3';
import { describe, describeProbe, formatDistance, HINT, NOTE, NOTE_SHORT, PRESETS, SUBTITLE, TIP, TITLE } from './data.ts';
import type { Route } from './route.ts';

const whole = d3.format(',.0f');

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export interface Placed {
  node: HTMLElement;
}

/** Five numbers in a row: distance, ascent, descent, steepest grade, Naismith time. */
export function createStats(parent: HTMLElement, route: Route): Placed {
  const node = el('div', 'ct-stats');
  const defs: [string, (r: Route) => string][] = [
    ['Distance', (r) => (r.derived.stats ? formatDistance(r.derived.stats.distance) : '\u2013')],
    ['Ascent', (r) => (r.derived.stats ? `${whole(r.derived.stats.ascent)} m` : '\u2013')],
    ['Descent', (r) => (r.derived.stats ? `${whole(r.derived.stats.descent)} m` : '\u2013')],
    ['Steepest', (r) => (r.derived.stats ? `${whole(r.derived.stats.maxGrade)}%` : '\u2013')],
    ['Walking', (r) => r.derived.time],
  ];
  const values = defs.map(([label]) => {
    const cell = el('div', 'ct-stat');
    cell.append(el('span', 'ct-stat-label', label));
    const value = el('span', 'ct-stat-value', '\u2013');
    cell.append(value);
    node.append(cell);
    return value;
  });
  const update = (): void => defs.forEach(([, f], i) => values[i] && (values[i].textContent = f(route)));
  route.subscribe((c) => c === 'route' && update());
  update();
  parent.append(node);
  return { node };
}

export interface PanelActions {
  /** Runs after a preset is applied: the map recentres on the crater. */
  onPreset(): void;
}

/** The side panel (wide) or the control rows (narrow): headline, copy, presets, undo and clear. */
export function createPanel(parent: HTMLElement, route: Route, actions: PanelActions): Placed {
  const node = el('div', 'ct-panel');
  const head = el('div', 'ct-head');
  head.append(el('h2', 'ct-title', TITLE), el('div', 'ct-sub', SUBTITLE));
  const copy = el('p', 'ct-copy');
  const probe = el('p', 'ct-probe');
  const note = el('p', 'ct-note', NOTE);
  const tip = el('p', 'ct-tip', TIP);
  const controls = el('div', 'ct-controls');
  const presets = el('div', 'ct-seg');
  const buttons = PRESETS.map((p) => {
    const b = el('button', 'ct-btn', p.label);
    b.type = 'button';
    b.addEventListener('click', () => {
      route.set(p.points, p.id);
      actions.onPreset();
    });
    presets.append(b);
    return b;
  });
  const undo = el('button', 'ct-btn ghost', 'Undo');
  const clear = el('button', 'ct-btn ghost', 'Clear');
  undo.type = clear.type = 'button';
  undo.addEventListener('click', () => route.undo());
  clear.addEventListener('click', () => route.clear());
  const acts = el('div', 'ct-acts');
  acts.append(undo, clear);
  controls.append(presets, acts);
  node.append(head, copy, probe, tip, controls, note);

  const update = (change: 'route' | 'probe'): void => {
    probe.textContent = describeProbe(route);
    if (change === 'route') {
      copy.textContent = describe(route);
      PRESETS.forEach((p, i) => buttons[i]?.classList.toggle('on', route.tag === p.id));
      undo.disabled = clear.disabled = route.points.length === 0;
    }
  };
  route.subscribe(update);
  update('route');
  parent.append(node);
  return { node };
}

/** Title (and the cell-size caveat when stacked) over the map, and the empty-state hint. */
export function createCaptions(parent: HTMLElement, route: Route, withHint: boolean): { caption: HTMLElement; hint: HTMLElement | null } {
  const caption = el('div', 'ct-caption');
  caption.append(el('span', 'ct-caption-title', TITLE), el('span', 'ct-caption-note', NOTE_SHORT));
  parent.append(caption);
  if (!withHint) return { caption, hint: null };
  const hint = el('div', 'ct-hint', HINT);
  parent.append(hint);
  route.subscribe((c) => c === 'route' && hint.classList.toggle('gone', route.tag === null && route.points.length > 0));
  return { caption, hint };
}
