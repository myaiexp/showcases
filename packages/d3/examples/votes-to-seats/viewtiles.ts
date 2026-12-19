// District tiles: one mini seat bar per district (a winner cell at 200), tap for its working
import * as d3 from 'd3';
import { partyColor } from './data.ts';
import { districtName, type DistrictPlan } from './districts.ts';
import type { Outcome } from './election.ts';
import type { Box } from './layout.ts';
import type { G, Motion } from './util.ts';

export interface Tiles {
  /** Lays the tiles of `plan` out in `box` and rebuilds the join (the plan's tile count). */
  configure(box: Box, plan: DistrictPlan): void;
  update(outcome: Outcome, selected: number, motion: Motion): void;
  /** The box of district `d`, for placing the popover. */
  boxOf(d: number): Box;
}

interface Seg {
  party: number;
  x: number;
  w: number;
}

/** Tile boxes: one, a row sized by seats (13), or a grid shaped to the box (40, 200). */
function geometry(plan: DistrictPlan, area: Box): Box[] {
  const n = plan.sizes.length;
  if (n === 1) return [area];
  if (plan.id === 'regions') {
    const gap = 3;
    const room = area.w - gap * (n - 1);
    const floor = Math.min(18, (room / n) * 0.6);
    let x = area.x;
    return plan.sizes.map((s) => {
      const w = floor + ((room - floor * n) * s) / d3.sum(plan.sizes);
      const b = { x, y: area.y, w, h: area.h };
      x += w + gap;
      return b;
    });
  }
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * area.w) / area.h))));
  const rows = Math.ceil(n / cols);
  const gap = plan.id === 'forty' ? 2 : 1.5;
  const w = (area.w - gap * (cols - 1)) / cols;
  const h = (area.h - gap * (rows - 1)) / rows;
  return d3.range(n).map((i) => ({ x: area.x + (i % cols) * (w + gap), y: area.y + Math.floor(i / cols) * (h + gap), w, h }));
}

export function createTiles(g: G, opts: { preview: boolean; onPick(d: number): void }): Tiles {
  const caption = g.append('text').attr('class', 'vs-caption');
  const holder = g.append('g');
  let plan!: DistrictPlan;
  let geo: Box[] = [];
  let signature: string[] = [];

  function segs(seats: number[], w: number): Seg[] {
    const total = d3.sum(seats);
    let x = 0;
    return seats.flatMap((s, party) => {
      if (s === 0) return [];
      const seg = { party, x, w: (w * s) / total };
      x += seg.w;
      return [seg];
    });
  }

  return {
    configure(box, p) {
      plan = p;
      const head = opts.preview ? 0 : 22;
      caption
        .attr('x', box.x)
        .attr('y', box.y + 12)
        .text(opts.preview ? '' : plan.caption + (plan.sizes.length > 1 ? ': tap one for its count' : ': tap it for the count'));
      geo = geometry(plan, { x: box.x, y: box.y + head, w: box.w, h: box.h - head });
      signature = [];
      const tiles = holder
        .selectAll<SVGGElement, number>('g.vs-tile')
        .data(d3.range(geo.length), (i) => i as number)
        .join((enter) => {
          const t = enter.append('g').attr('class', 'vs-tile');
          t.append('g').attr('class', 'vs-segs');
          t.append('rect').attr('class', 'vs-frame').attr('rx', 2);
          if (!opts.preview) t.append('rect').attr('class', 'vs-tap').attr('rx', 2).on('click', (_, i) => opts.onPick(i));
          return t;
        });
      tiles.attr('transform', (i) => `translate(${geo[i]!.x},${geo[i]!.y})`);
      tiles.select('.vs-frame').attr('width', (i) => geo[i]!.w).attr('height', (i) => geo[i]!.h);
      tiles.select('.vs-tap').attr('width', (i) => geo[i]!.w).attr('height', (i) => geo[i]!.h);
    },
    update(outcome, selected, motion) {
      const tiles = holder.selectAll<SVGGElement, number>('g.vs-tile');
      tiles.classed('is-selected', (i) => i === selected);
      tiles
        .filter((i) => signature[i] !== outcome.district[i]!.join())
        .each(function (i) {
          signature[i] = outcome.district[i]!.join();
          d3.select(this)
            .select('.vs-segs')
            .selectAll('rect')
            .data(segs(outcome.district[i]!, geo[i]!.w), (s) => (s as Seg).party)
            .join('rect')
            .attr('y', 0)
            .attr('height', geo[i]!.h)
            .attr('rx', 2)
            .attr('x', (s) => (s as Seg).x)
            .attr('width', (s) => (s as Seg).w)
            .attr('fill', (s) => partyColor((s as Seg).party));
          d3.select(this).select('title').remove();
          if (!opts.preview) d3.select(this).append('title').text(`${districtName(plan, i)}: ${outcome.district[i]!.join(' · ')}`);
        });
      if (motion === 'play') tiles.interrupt('fade').style('opacity', 0.55).transition('fade').duration(600).style('opacity', 1);
    },
    boxOf: (d) => geo[d] ?? { x: 0, y: 0, w: 0, h: 0 },
  };
}
