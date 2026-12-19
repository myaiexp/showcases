// Poll results: dot-plot histogram over the interval strip, shared axis
import * as d3 from 'd3';
import { BIN_WIDTH, HALF_SPAN, STRIP_ROWS } from './data.ts';
import type { Layout, Rect } from './layout.ts';
import { isMiss, stackDots, summary, type PollResult } from './poll.ts';

export interface Charts {
  /** Positions both charts and their axes for a truth; `glide` moves the axes with a transition. */
  place(L: Layout, truth: number, glide: boolean): void;
  /** Redraws from the poll list; `drop` makes the newest dot fall into its stack. */
  draw(polls: readonly PollResult[], truth: number, drop: boolean): void;
  /** The histogram's plot area, for centring a message in it. */
  histBox(): Rect;
}

type Svg = d3.Selection<SVGSVGElement, undefined, null, undefined>;
interface Dot {
  id: number;
  cx: number;
  cy: number;
}

const pct = d3.format('.0%');
/** Where each dot is headed, and which dots are still mid-fall. */
const target = new WeakMap<SVGCircleElement, number>();
const falling = new WeakSet<SVGCircleElement>();
const tenth = (v: number): string => (v * 100).toFixed(1);

export function createCharts(svg: Svg): Charts {
  const hist = svg.append('g').attr('class', 'moe-hist');
  const histLeft = hist.append('text').attr('class', 'moe-head').text('Each dot is one poll');
  const histRight = hist.append('text').attr('class', 'moe-head moe-end');
  const histAxis = hist.append('g').attr('class', 'moe-axis');
  const histTruth = hist.append('line').attr('class', 'moe-truth');
  const dotsG = hist.append('g');

  const strip = svg.append('g').attr('class', 'moe-strip');
  const stripLeft = strip.append('text').attr('class', 'moe-head').text(`Last ${STRIP_ROWS} polls`);
  const stripMid = strip.append('text').attr('class', 'moe-head moe-mid moe-truth-label');
  const stripRight = strip.append('text').attr('class', 'moe-head moe-end');
  const stripAxis = strip.append('g').attr('class', 'moe-axis moe-ticks');
  const stripTruth = strip.append('line').attr('class', 'moe-truth');
  const rowsG = strip.append('g');

  const x = d3.scaleLinear();
  let hr: Rect = { x: 0, y: 0, w: 0, h: 0 };
  let sr = hr;
  let hTop = 0;
  let hBase = 0;
  let sTop = 0;
  let sBase = 0;

  const clampX = (v: number): number => {
    const [a, b] = x.range() as [number, number];
    return Math.max(a, Math.min(b, x(v)));
  };

  return {
    histBox: () => ({ x: hr.x, y: hTop, w: hr.w, h: hBase - hTop }),
    place(L, truth, glide) {
      hr = L.hist;
      sr = L.strip;
      x.domain([truth - HALF_SPAN, truth + HALF_SPAN]).range([hr.x + 10, hr.x + hr.w - 10]);
      hTop = hr.y + 22;
      hBase = hr.y + hr.h - 20;
      sTop = sr.y + 24;
      sBase = sr.y + sr.h - 8;
      const ticks = Math.max(3, Math.floor(hr.w / 64));
      const hax = d3.axisBottom(x).ticks(ticks).tickFormat(pct).tickSizeOuter(0);
      const sax = d3.axisBottom(x).ticks(ticks).tickFormat(() => '').tickSizeOuter(0).tickSize(4);
      histAxis.attr('transform', `translate(0,${hBase})`);
      stripAxis.attr('transform', `translate(0,${sBase})`);
      histLeft.attr('x', hr.x + 10).attr('y', hr.y + 13);
      histRight.attr('x', hr.x + hr.w - 10).attr('y', hr.y + 13);
      stripLeft.attr('x', sr.x + 10).attr('y', sr.y + 13);
      stripRight.attr('x', sr.x + sr.w - 10).attr('y', sr.y + 13);
      stripMid.attr('x', x(truth)).attr('y', sr.y + 13).text(`truth ${pct(truth)}`);
      for (const g of [histAxis, stripAxis]) g.selectAll('*').interrupt();
      histTruth.interrupt();
      stripTruth.interrupt();
      const lineAt = (line: typeof histTruth, y1: number, y2: number): void => {
        line.attr('y1', y1).attr('y2', y2);
        if (glide) line.transition().duration(450).attr('x1', x(truth)).attr('x2', x(truth));
        else line.attr('x1', x(truth)).attr('x2', x(truth));
      };
      lineAt(histTruth, hTop - 4, hBase);
      lineAt(stripTruth, sTop - 4, sBase);
      if (glide) {
        histAxis.transition().duration(450).call(hax);
        stripAxis.transition().duration(450).call(sax);
      } else {
        histAxis.call(hax);
        stripAxis.call(sax);
      }
    },
    draw(polls, truth, drop) {
      const lo = x.domain()[0] ?? 0;
      const hi = x.domain()[1] ?? 1;
      const stack = stackDots(
        polls.map((p) => p.p),
        lo,
        hi,
        BIN_WIDTH,
      );
      const binPx = x(lo + BIN_WIDTH) - x(lo);
      const d = Math.max(0.5, Math.min(binPx * 0.94, 9, (hBase - hTop) / Math.max(1, stack.maxStack)));
      const items: Dot[] = stack.dots.map((s) => ({
        id: polls[s.index]?.id ?? 0,
        cx: x(lo + (s.bin + 0.5) * BIN_WIDTH),
        cy: hBase - (s.row + 0.5) * d - 0.5,
      }));
      const sel = dotsG.selectAll<SVGCircleElement, Dot>('circle').data(items, (i) => i.id);
      sel.exit().remove();
      const fresh = sel
        .enter()
        .append('circle')
        .attr('class', 'moe-dot')
        .attr('cx', (i) => i.cx)
        .attr('r', d / 2)
        .attr('cy', (i) => (drop ? hTop - 10 : i.cy));
      fresh.each(function (i) {
        target.set(this, i.cy);
        if (!drop) return;
        // Each dot finishes its own fall, under its own transition name; a later poll only moves its landing spot.
        falling.add(this);
        d3.select(this)
          .transition(`fall-${i.id}`)
          .duration(420)
          .ease(d3.easeBounceOut)
          .attrTween('cy', function () {
            const from = hTop - 10;
            return (t) => String(from + ((target.get(this) ?? from) - from) * t);
          })
          .on('end', function () {
            falling.delete(this);
          });
      });
      sel.each(function (i) {
        target.set(this, i.cy);
        if (!falling.has(this)) d3.select(this).attr('cy', i.cy);
      });
      sel.attr('cx', (i) => i.cx).attr('r', d / 2);

      const stats = summary(polls.map((p) => p.p));
      histRight.text(stats ? (hr.w < 300 ? `\u03c3 ${tenth(stats.sd)} pts` : `mean ${tenth(stats.mean)}% \u00b7 \u03c3 ${tenth(stats.sd)} pts`) : '');

      const rows = polls.slice(-STRIP_ROWS).reverse();
      const rowH = (sBase - sTop) / STRIP_ROWS;
      const rowSel = rowsG
        .selectAll<SVGGElement, PollResult>('g')
        .data(rows, (r) => r.id)
        .join((enter) => {
          const g = enter.append('g').attr('class', 'moe-row');
          g.append('line');
          g.append('circle');
          return g;
        });
      rowSel.classed('miss', (r) => isMiss(r, truth)).attr('transform', (_r, i) => `translate(0,${sTop + (i + 0.5) * rowH})`);
      rowSel
        .select('line')
        .attr('x1', (r) => clampX(r.lo))
        .attr('x2', (r) => clampX(r.hi))
        .attr('stroke-width', Math.max(1, Math.min(2.6, rowH * 0.5)));
      rowSel
        .select('circle')
        .attr('cx', (r) => clampX(r.p))
        .attr('r', Math.max(1.2, Math.min(3, rowH * 0.36)));
      const missed = rows.filter((r) => isMiss(r, truth)).length;
      stripRight.classed('warn', missed > 0).text(rows.length ? `${missed} of ${rows.length} missed` : '');
    },
  };
}
