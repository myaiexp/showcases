// Explore's readout: a rule at the nearest year and that year's breakdown
import * as d3 from 'd3';
import { colorOf, labelOf, short } from './data.ts';
import type { Frame } from './frame.ts';
import { type Series, groupValue, yearOf } from './story.ts';

type G = d3.Selection<SVGGElement, undefined, null, undefined>;

export interface Hover {
  layout(frame: Frame): void;
  enable(on: boolean): void;
  hide(): void;
}

const money = (m: number): string => (m >= 1000 ? short(m) : `$${d3.format(',.0f')(m)}M`);
const share = (v: number): string => (v > 0 && v < 0.005 ? '<1%' : d3.format('.0%')(v));

export function createHover(plot: G, host: HTMLElement, s: Series, frameOf: () => Frame): Hover {
  const rule = plot.append('line').attr('class', 'hover-rule').attr('opacity', 0);
  const dot = plot.append('circle').attr('class', 'hover-dot').attr('r', 4).attr('opacity', 0);
  const hit = plot.append('rect').attr('class', 'hover-hit');
  const tip = document.createElement('div');
  tip.className = 'rm-tip';
  const head = document.createElement('div');
  head.className = 'rm-tip-head';
  const yearEl = document.createElement('b');
  const totalEl = document.createElement('span');
  head.append(yearEl, totalEl);
  tip.append(head);
  const rows = new Map(
    [...s.groups].reverse().map((g) => {
      const row = document.createElement('div');
      row.className = 'rm-tip-row';
      const sw = document.createElement('i');
      sw.style.background = colorOf(g);
      const [name, val, pct] = [document.createElement('span'), document.createElement('span'), document.createElement('em')];
      name.textContent = labelOf(g);
      row.append(sw, name, val, pct);
      tip.append(row);
      return [g, { row, val, pct }] as const;
    }),
  );
  host.append(tip);
  const nearest = d3.bisector((d: Date) => +d).center;
  let enabled = false;

  function hide(): void {
    rule.attr('opacity', 0);
    dot.attr('opacity', 0);
    tip.classList.remove('on');
  }

  function at(event: PointerEvent): void {
    if (!enabled) return;
    const frame = frameOf();
    const [px] = d3.pointer(event, hit.node());
    const [d0, d1] = frame.domain;
    const lo = s.years.findIndex((d) => +d >= +d0);
    const hi = s.years.findLastIndex((d) => +d <= +d1);
    const i = Math.max(lo, Math.min(hi, nearest(s.years, +frame.x.invert(px))));
    const cx = frame.x(s.years[i]!);
    rule.attr('x1', cx).attr('x2', cx).attr('y1', 0).attr('y2', frame.layout.plot.h).attr('opacity', 1);
    dot.attr('cx', cx).attr('cy', frame.y(s.total[i]!)).attr('opacity', 1);
    yearEl.textContent = String(yearOf(s.years[i]!));
    totalEl.textContent = money(s.total[i]!);
    for (const [g, r] of rows) {
      const v = groupValue(s, g, i);
      r.row.style.display = v > 0 ? '' : 'none';
      r.row.style.order = String(Math.round(1e6 - v));
      r.val.textContent = money(v);
      r.pct.textContent = share(v / s.total[i]!);
    }
    const l = frame.layout;
    tip.style.left = `${l.margin.left + (cx < l.plot.w / 2 ? l.plot.w - tip.offsetWidth - 8 : 8)}px`;
    tip.style.top = `${l.margin.top + 8}px`;
    tip.classList.add('on');
  }

  hit
    .on('pointermove pointerdown', at)
    .on('pointerleave', (event: PointerEvent) => {
      // A finger lifting is a pointerleave too, and the tap's readout should stay.
      if (event.pointerType === 'mouse') hide();
    });

  return {
    hide,
    layout(frame) {
      const { plot: p } = frame.layout;
      hit.attr('width', p.w).attr('height', p.h);
      tip.style.width = `${frame.layout.wide ? 184 : 160}px`;
      hide();
    },
    enable(on) {
      enabled = on;
      hit.classed('is-on', on);
      if (!on) hide();
    },
  };
}
