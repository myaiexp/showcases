// Pottery wheel: the profile editor, an SVG cross-section with one draggable handle per height
import type { ShowcaseStage } from '../../shared/showcase-stage.ts';
import { clampRadius, HEIGHTS, LIP_Y, outline, type Radii, resample } from './profile.ts';

const NS = 'http://www.w3.org/2000/svg';
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};

export interface Editor {
  svg: SVGSVGElement;
  /** Replaces the radii (no events) and redraws. */
  set(radii: Radii): void;
  get(): number[];
  /** Re-fits the drawing to the svg's current size. */
  layout(): void;
}

export interface EditorOptions {
  interactive: boolean;
  /** During a drag, per move. */
  onLive?(radii: number[]): void;
  /** On release (or after the last arrow key): the moment to recompile. */
  onCommit?(radii: number[]): void;
}

export function createEditor(stage: ShowcaseStage, parent: HTMLElement, radii: Radii, o: EditorOptions): Editor {
  let r = [...radii];
  let w = 0;
  let h = 0;
  let u = 1;
  let cx = 0;
  let top = 0;
  const svg = el('svg', { class: 'pw-editor', role: 'group', 'aria-label': 'Vase profile' });
  const back = el('g');
  const section = el('path', { class: 'pw-section' });
  const outer = el('path', { class: 'pw-outer' });
  const handles = HEIGHTS.map((_, i) => {
    const g = el('g', { class: 'pw-handle', tabindex: o.interactive ? 0 : -1, role: 'slider' });
    g.setAttribute('aria-label', i === 0 ? 'Foot radius' : i === HEIGHTS.length - 1 ? 'Lip radius' : `Radius ${i + 1}`);
    g.dataset.i = String(i);
    g.append(el('circle', { class: 'pw-halo', r: 17 }), el('circle', { class: 'pw-knob', r: 8 }));
    return g;
  });
  svg.append(back, section, outer, ...handles);
  parent.append(svg);

  const X = (rad: number): number => cx + rad * u;
  const Y = (y: number): number => top + (LIP_Y - y) * u;
  const mirror = (pts: [number, number][]): string =>
    pts.map(([x, y]) => `${(2 * cx - X(x)).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L');
  const side = (pts: [number, number][]): string => pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L');

  function drawStatic(): void {
    back.replaceChildren();
    for (const y of HEIGHTS) {
      back.append(el('line', { class: 'pw-rail', x1: cx - 1.02 * u, x2: cx + 1.02 * u, y1: Y(y), y2: Y(y) }));
    }
    back.append(el('line', { class: 'pw-axis', x1: cx, x2: cx, y1: top - 12, y2: Y(-0.9) + 14 }));
    for (const [text, y, dy] of [['LIP', LIP_Y, -6], ['FOOT', -0.9, 16]] as const) {
      const t = el('text', { class: 'pw-tick', x: cx + 1.02 * u, y: Y(y) + dy, 'text-anchor': 'end' });
      t.textContent = text;
      back.append(t);
    }
  }

  function draw(): void {
    const half = outline(r, 24);
    section.setAttribute('d', `M${side(half)} Z M${mirror(half)} Z`);
    const wall = resample(r, 40);
    outer.setAttribute('d', `M${side(wall)} M${mirror(wall)}`);
    handles.forEach((g, i) => {
      g.setAttribute('transform', `translate(${X(r[i]!).toFixed(1)} ${Y(HEIGHTS[i]!).toFixed(1)})`);
      g.setAttribute('aria-valuenow', r[i]!.toFixed(2));
    });
  }

  function layout(): void {
    w = svg.clientWidth;
    h = svg.clientHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const padX = Math.min(26, w * 0.1);
    const padY = Math.min(30, h * 0.1);
    u = Math.min((h - 2 * padY) / 1.8, (w / 2 - padX) / 1.0);
    cx = w / 2;
    top = (h - 1.8 * u) / 2;
    const knob = Math.max(4, Math.min(8, u * 0.075));
    for (const g of handles) g.querySelector('.pw-knob')?.setAttribute('r', String(knob));
    drawStatic();
    draw();
  }

  if (o.interactive) {
    let active = -1;
    const place = (e: PointerEvent): void => {
      const box = svg.getBoundingClientRect();
      r[active] = clampRadius((e.clientX - box.left - cx) / u);
      draw();
      o.onLive?.([...r]);
    };
    const onDown = (e: PointerEvent): void => {
      const box = svg.getBoundingClientRect();
      const y = e.clientY - box.top;
      // The nearest height takes the drag, wherever on the sheet the finger lands.
      active = HEIGHTS.reduce((best, hy, i) => (Math.abs(Y(hy) - y) < Math.abs(Y(HEIGHTS[best]!) - y) ? i : best), 0);
      // A synthetic pointer has no capture to take; the drag still works while it stays over the sheet.
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        /* no active pointer */
      }
      handles[active]!.classList.add('on');
      place(e);
    };
    svg.addEventListener('pointerdown', onDown, { signal: stage.signal });
    svg.addEventListener('pointermove', (e) => active >= 0 && place(e), { signal: stage.signal });
    const release = (): void => {
      if (active < 0) return;
      handles[active]!.classList.remove('on');
      active = -1;
      o.onCommit?.([...r]);
    };
    svg.addEventListener('pointerup', release, { signal: stage.signal });
    svg.addEventListener('pointercancel', release, { signal: stage.signal });

    let cancelKey = (): void => {};
    const onKey = (e: KeyboardEvent): void => {
      const i = Number((e.target as SVGElement).dataset.i ?? -1);
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
      if (i < 0 || !dir) return;
      e.preventDefault();
      r[i] = clampRadius(r[i]! + dir * (e.shiftKey ? 0.1 : 0.03));
      draw();
      o.onLive?.([...r]);
      cancelKey();
      cancelKey = stage.after(320, () => o.onCommit?.([...r]));
    };
    svg.addEventListener('keydown', onKey, { signal: stage.signal });
  }

  return {
    svg,
    set(next) {
      r = [...next];
      draw();
    },
    get: () => [...r],
    layout,
  };
}
