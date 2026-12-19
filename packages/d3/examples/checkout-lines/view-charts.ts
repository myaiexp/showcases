// One shop's two charts: the rolling mean wait over the afternoon and a histogram of waits so far
import * as d3 from 'd3';
import { LONG_COLOR } from './data.ts';
import type { Mode } from './queue.ts';
import { BINS, binWaits, LONG_WAIT, waitsSoFar, type Run } from './run.ts';

export interface ShopChart {
  resize(w: number, h: number): void;
  draw(run: Run, t: number): void;
}

const M = { l: 28, r: 8, t: 16, b: 17 };

export function createShopChart(host: HTMLElement, mode: Mode, color: string): ShopChart {
  const svg = d3.select(host).append('svg').attr('class', 'cl-chart-svg').attr('role', 'img').attr('aria-label', `${mode === 'snake' ? 'One snake queue' : 'A line per till'}: rolling mean wait over the afternoon and a histogram of the waits so far`);
  const line = svg.append('g').attr('class', 'cl-panel');
  const hist = svg.append('g').attr('class', 'cl-panel');
  line.append('text').attr('class', 'cl-chart-title').attr('x', M.l).attr('y', 10).text('Rolling mean wait');
  hist.append('text').attr('class', 'cl-chart-title').attr('x', M.l).attr('y', 10).text('Waits so far');
  const lx = line.append('g').attr('class', 'cl-axis');
  const ly = line.append('g').attr('class', 'cl-axis');
  const hx = hist.append('g').attr('class', 'cl-axis');
  const hy = hist.append('g').attr('class', 'cl-axis');
  const area = line.append('path').attr('class', 'cl-area').attr('fill', color);
  const path = line.append('path').attr('class', 'cl-line').attr('stroke', color);
  const head = line.append('circle').attr('class', 'cl-head').attr('r', 3).attr('fill', color);
  const bars = hist
    .append('g')
    .selectAll('rect')
    .data(d3.range(BINS))
    .join('rect')
    .attr('class', 'cl-bar');
  const lineBox = { w: 0, h: 0 };
  const histBox = { w: 0, h: 0 };
  const xt = d3.scaleLinear();
  const yt = d3.scaleLinear();
  const hxs = d3.scaleLinear();
  const hys = d3.scaleLinear();
  let drawn: Run | null = null;
  let lastT = 0;

  const curve = d3.line<number>().defined((v) => !Number.isNaN(v));
  const fill = d3.area<number>().defined((v) => !Number.isNaN(v));

  function axes(run: Run): void {
    const { domains, length } = run;
    xt.domain([0, length]);
    yt.domain([0, domains.mean]).nice(3);
    hxs.domain([0, domains.cap]);
    hys.domain([0, domains.count]).nice(3);
    const hours = (d: d3.NumberValue): string => `${Number(d) / 60}h`;
    const minTicks = (d3.range(0, Math.floor(length / 60) + 1) as number[]).map((k) => k * 60);
    lx.attr('transform', `translate(0,${lineBox.h - M.b})`).call(
      d3.axisBottom(xt).tickValues(lineBox.w < 190 ? minTicks.filter((_, k) => k % 2 === 0) : minTicks).tickFormat(hours).tickSize(3),
    );
    ly.attr('transform', `translate(${M.l},0)`).call(d3.axisLeft(yt).ticks(3).tickSize(-(lineBox.w - M.l - M.r)).tickFormat(d3.format('~g')));
    hx.attr('transform', `translate(0,${histBox.h - M.b})`).call(
      d3
        .axisBottom(hxs)
        .tickValues([0, domains.cap / 2, domains.cap])
        .tickFormat((d) => (Number(d) === domains.cap ? `${d}+` : String(d)))
        .tickSize(3),
    );
    hy.attr('transform', `translate(${M.l},0)`).call(d3.axisLeft(hys).ticks(3).tickSize(-(histBox.w - M.l - M.r)).tickFormat(d3.format('~s')));
  }

  const ranges = (): void => {
    xt.range([M.l, lineBox.w - M.r]);
    yt.range([lineBox.h - M.b, M.t]);
    hxs.range([M.l, histBox.w - M.r]);
    hys.range([histBox.h - M.b, M.t]);
  };

  return {
    resize(w, h) {
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      const side = w >= 300;
      lineBox.w = side ? Math.round(w * 0.52) : w;
      lineBox.h = side ? h : Math.floor(h / 2);
      histBox.w = side ? w - lineBox.w : w;
      histBox.h = side ? h : h - lineBox.h;
      line.attr('transform', 'translate(0,0)');
      hist.attr('transform', `translate(${side ? lineBox.w : 0},${side ? 0 : lineBox.h})`);
      ranges();
      if (drawn) {
        axes(drawn);
        this.draw(drawn, lastT);
      }
    },
    draw(run, t) {
      lastT = t;
      if (run !== drawn) {
        drawn = run;
        ranges();
        axes(run);
      }
      const last = Math.min(run.length, Math.floor(t));
      const series = run.shops[mode].rolling.slice(0, last + 1);
      curve.x((_, g) => xt(g)).y((v) => yt(v));
      fill.x((_, g) => xt(g)).y0(yt(0)).y1((v) => yt(v));
      path.attr('d', curve(series));
      area.attr('d', fill(series));
      const v = series[series.length - 1];
      head.attr('display', v === undefined || Number.isNaN(v) ? 'none' : null);
      if (v !== undefined && !Number.isNaN(v)) head.attr('cx', xt(last)).attr('cy', yt(v));
      const bins = binWaits(waitsSoFar(run.shops[mode].served, t), run.domains.cap);
      bars
        .attr('x', (k) => hxs(bins[k]?.x0 ?? 0) + 0.5)
        .attr('width', (k) => Math.max(0, hxs(bins[k]?.x1 ?? 0) - hxs(bins[k]?.x0 ?? 0) - 1))
        .attr('y', (k) => hys(bins[k]?.length ?? 0))
        .attr('height', (k) => Math.max(0, histBox.h - M.b - hys(bins[k]?.length ?? 0)))
        .attr('fill', (k) => (((bins[k]?.x0 ?? 0) + (bins[k]?.x1 ?? 0)) / 2 > LONG_WAIT ? LONG_COLOR : color));
    },
  };
}
