// Disk Map: the sunburst and the treemap as one keyed join of marks, with hand-written zoom tweens
import * as d3 from 'd3';
import { bytes } from './format.ts';
import { createHub } from './hub.ts';
import { shadeOf } from './kinds.ts';
import { sunGeom, sunMarks, treeMarks, type Geom, type Mark } from './scene.ts';
import type { Change, DiskState } from './state.ts';

export interface MapView {
  resize(width: number, height: number): void;
  update(change: Change): void;
}

type Pass = Change | 'resize';
const DUR = 720;
const PAD = 6;
/** Space kept between the outer ring and the edge of the map box. */
const MARGIN = 10;
/** Height kept under the drawing for the readout line (full view only). */
const READOUT = 26;
const rectPath = (g: Geom): string => `M${g.x0},${g.y0}H${g.x1}V${g.y1}H${g.x0}Z`;
const collapse = (g: Geom): Geom => {
  const x = (g.x0 + g.x1) / 2;
  const y = (g.y0 + g.y1) / 2;
  return { x0: x, x1: x, y0: y, y1: y };
};

export function createMap(host: HTMLElement, state: DiskState, interactive: boolean): MapView {
  const svg = d3.select(host).append('svg').attr('class', 'dm-svg').attr('role', 'img').attr('aria-label', 'Disk usage map');
  const view = svg.append('g').attr('class', 'view');
  const gMarks = view.append('g').attr('class', 'marks');
  const hub = createHub(view.node() as SVGGElement, state, interactive);
  const readout = d3.select(host).append('div').attr('class', 'dm-readout');
  const current = new WeakMap<Element, Geom>();
  let W = 0;
  let H = 0;
  let R = 0;
  let R0 = 0;
  let drawn: 'rings' | 'tiles' | null = null;
  let lastFocus = state.focusPath;
  let lastRects = new Map<string, Geom>();

  const radius = (y: number): number => (y <= 1 ? y * R0 : R0 + ((Math.min(y, 4) - 1) * (R - R0)) / 3);
  const arc = d3
    .arc<Geom>()
    .startAngle((g) => g.x0)
    .endAngle((g) => g.x1)
    .innerRadius((g) => radius(g.y0))
    .outerRadius((g) => radius(g.y1))
    .padAngle((g) => Math.min((g.x1 - g.x0) / 2, 0.006));

  const label = (d: Mark, g: Geom): string => {
    if (state.mode !== 'tiles') return '';
    const w = g.x1 - g.x0;
    const fits = d.band ? w > 44 : w > 58 && g.y1 - g.y0 > 22;
    if (!fits) return '';
    const max = Math.floor((w - 10) / 6.4);
    return d.name.length > max ? `${d.name.slice(0, Math.max(1, max - 1))}\u2026` : d.name;
  };
  /** Paints a mark at geometry `g`: the one place its shape and label are written. */
  const draw = (el: Element, g: Geom, d: Mark): void => {
    current.set(el, g);
    const path = el.firstElementChild;
    const text = el.lastElementChild;
    path?.setAttribute('d', state.mode === 'rings' ? (arc(g) ?? '') : rectPath(g));
    if (text && state.mode === 'tiles') {
      text.setAttribute('x', String(g.x0 + 5));
      text.setAttribute('y', String(g.y0 + 12));
      text.textContent = label(d, g);
    }
  };
  const opacity = (d: Mark): number => [0.13, 0.5, 1][state.light(d.path)] ?? 1;
  const ancestorGeom = (path: string, rects: Map<string, Geom>): Geom | undefined => {
    for (let p = path.slice(0, path.lastIndexOf('/')); p; p = p.slice(0, p.lastIndexOf('/'))) {
      const g = rects.get(p);
      if (g) return g;
    }
    return undefined;
  };

  function render(pass: Pass): void {
    if (W <= 0 || H <= 0) return;
    const a = state.analysis;
    const mode = state.mode;
    const rebuild = mode !== drawn;
    const instant = rebuild || pass === 'resize';
    const animate = !instant && (pass === 'zoom' || pass === 'tree');
    const rings = mode === 'rings';
    const bottom = interactive ? READOUT : 0;
    view.attr('transform', rings ? `translate(${W / 2},${(H - bottom) / 2})` : `translate(${PAD},${PAD})`);
    hub.show(rings);
    if (rebuild) gMarks.selectAll('g.mk').interrupt('zoom').interrupt('fade').remove();
    const marks = rings ? sunMarks(a, state.focusPath) : treeMarks(a, state.focusPath, W - 2 * PAD, H - bottom - 2 * PAD);
    const rects = new Map(marks.map((m) => [m.path, m.geom]));
    rects.set(state.focusPath, { x0: 0, x1: W - 2 * PAD, y0: 0, y1: H - bottom - 2 * PAD });
    const oldFocus = a.byPath.get(lastFocus);
    const newFocus = a.byPath.get(state.focusPath);

    const start = (d: Mark): Geom => {
      if (instant) return d.geom;
      if (rings) {
        const n = a.byPath.get(d.path);
        return pass === 'zoom' && n && oldFocus ? sunGeom(n, oldFocus) : collapse(d.geom);
      }
      return lastRects.get(d.path) ?? ancestorGeom(d.path, lastRects) ?? collapse(d.geom);
    };
    const end = (d: Mark, el: Element): Geom => {
      const g = current.get(el) ?? d.geom;
      if (rings) {
        const n = a.byPath.get(d.path);
        return n && newFocus ? sunGeom(n, newFocus) : collapse(g);
      }
      return rects.get(d.path) ?? ancestorGeom(d.path, rects) ?? g;
    };

    const sel = gMarks.selectAll<SVGGElement, Mark>('g.mk').data(marks, (d) => d.path);
    const exit = sel.exit<Mark>();
    exit.classed('gone', true);
    if (animate) {
      exit
        .transition('zoom')
        .duration(DUR)
        .ease(d3.easeCubicInOut)
        .tween('geom', function (d) {
          const el = this;
          const i = d3.interpolateObject(current.get(el) ?? d.geom, end(d, el));
          return (t) => draw(el, i(t) as Geom, d);
        });
      exit.transition('fade').duration(DUR).style('opacity', 0).remove();
    } else {
      exit.interrupt('zoom').interrupt('fade').remove();
    }
    const enter = sel.enter().append('g').style('opacity', 0);
    enter.append('path');
    enter.append('text').attr('class', 'lb');
    enter.each(function (d) {
      draw(this, start(d), d);
    });
    if (interactive) {
      enter
        .on('click', (_e, d) => (d.dir ? state.focus(d.path) : state.pin(d.path === state.shown ? null : d.path)))
        .on('pointerenter', (e: PointerEvent, d) => e.pointerType === 'mouse' && state.hover(d.path))
        .on('pointerleave', () => state.hover(null));
    }
    const all = enter.merge(sel);
    all.attr('class', (d) => `mk ${d.dir ? 'dir' : 'file'}`);
    all.select<SVGPathElement>('path').attr('fill', (d) => shadeOf(d.kind, d.dir, d.rel, d.path));
    all.order();
    if (pass !== 'query') {
      if (animate) {
        all
          .transition('zoom')
          .duration(DUR)
          .ease(d3.easeCubicInOut)
          .tween('geom', function (d) {
            const el = this;
            const i = d3.interpolateObject(current.get(el) ?? d.geom, d.geom);
            return (t) => draw(el, i(t) as Geom, d);
          });
      } else {
        all.interrupt('zoom').each(function (d) {
          draw(this, d.geom, d);
        });
      }
    }
    if (instant && !rebuild) all.interrupt('fade').style('opacity', opacity);
    else all.transition('fade').duration(rebuild ? 420 : pass === 'query' ? 220 : DUR).style('opacity', opacity);
    drawn = mode;
    lastFocus = state.focusPath;
    lastRects = rects;
    paintHover();
  }

  function paintHover(): void {
    const a = state.analysis;
    const shown = state.shown && a.byPath.has(state.shown) ? state.shown : null;
    gMarks.selectAll<SVGGElement, Mark>('g.mk').classed('hot', (d) => d.path === shown);
    const n = a.byPath.get(shown ?? state.focusPath);
    const f = a.byPath.get(state.focusPath);
    if (n && f) {
      const share = f.data.size > 0 ? n.data.size / f.data.size : 0;
      const pct = n === f ? '' : `  \u00b7  ${share < 0.001 ? '<0.1' : d3.format('.1f')(share * 100)}% of this folder`;
      readout.text(`${n.data.path}  \u00b7  ${bytes(n.data.size)}${pct}`);
    }
    hub.paint();
  }

  return {
    resize(w, h) {
      W = w;
      H = h;
      R = Math.max(20, Math.min(w, h - (interactive ? READOUT : 0)) / 2 - MARGIN);
      R0 = Math.min(R * 0.5, Math.max(18, Math.min(64, R * 0.3)));
      svg.attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`);
      hub.resize(R0);
      render('resize');
    },
    update(change) {
      if (change === 'hover') paintHover();
      else render(change);
    },
  };
}
