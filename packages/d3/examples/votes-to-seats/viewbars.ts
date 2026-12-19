// Seats minus votes per party as diverging bars, with seat counts
import * as d3 from 'd3';
import { partyColor, PARTIES } from './data.ts';
import type { Box } from './layout.ts';
import { tween, type G, type Motion } from './util.ts';

export interface Diverge {
  layout(box: Box): void;
  update(shares: number[], seats: number[], motion: Motion): void;
}

const signed = d3.format('+.1f');

export function createDiverge(g: G, preview: boolean): Diverge {
  const n = PARTIES.length;
  const x = d3.scaleLinear();
  const y = d3.scaleBand<number>().domain(d3.range(n)).paddingInner(0.28).paddingOuter(0.1);
  let gap: number[] = new Array(n).fill(0);
  let seatCount: number[] = new Array(n).fill(0);

  const title = g.append('text').attr('class', 'vs-section').text(preview ? '' : 'Seats, and seats minus votes in points');
  const axis = g.append('line').attr('class', 'vs-zero');
  const rows = g.selectAll<SVGGElement, number>('g.vs-row').data(d3.range(n)).join('g').attr('class', 'vs-row');
  rows.append('circle').attr('class', 'vs-dot').attr('r', 4).attr('fill', (i) => partyColor(i));
  const names = rows.append('text').attr('class', 'vs-name').text((i) => PARTIES[i]!.short);
  const counts = rows.append('text').attr('class', 'vs-count').attr('text-anchor', 'end');
  const bars = rows.append('rect').attr('class', 'vs-diff').attr('rx', 2).attr('fill', (i) => partyColor(i));
  const values = rows.append('text').attr('class', 'vs-value');

  function paint(motion: Motion): void {
    const animate = motion === 'play';
    const reach = Math.max(6, Math.ceil((d3.max(gap, Math.abs) ?? 0) / 3) * 3);
    x.domain([-reach, reach]);
    axis.attr('x1', x(0)).attr('x2', x(0));
    tween(bars, animate)
      .attr('x', (i) => Math.min(x(0), x(gap[i]!)))
      .attr('width', (i) => Math.abs(x(gap[i]!) - x(0)));
    tween(values, animate)
      .attr('x', (i) => x(gap[i]!) + (gap[i]! >= 0 ? 5 : -5));
    values
      .attr('text-anchor', (i) => (gap[i]! >= 0 ? 'start' : 'end'))
      .text((i) => (Math.abs(gap[i]!) < 0.05 ? '0.0' : signed(gap[i]!)));
    counts.text((i) => (preview ? '' : seatCount[i]!));
  }

  return {
    layout(b) {
      const top = b.y + (preview ? 0 : 26);
      const nameW = Math.min(84, b.w * 0.3);
      const countW = preview ? 0 : 28;
      y.range([top, b.y + b.h - (preview ? 0 : 6)]);
      const left = b.x + nameW + countW + 6;
      // Room at both ends for a signed value label beside the longest bar.
      x.range([left + 36, b.x + b.w - 36]);
      title.attr('x', b.x).attr('y', b.y + 17);
      axis
        .attr('y1', top - 2)
        .attr('y2', b.y + b.h - (preview ? 0 : 4));
      const fs = Math.max(10, Math.min(12.5, y.bandwidth() * 0.62));
      rows.attr('transform', (i) => `translate(0,${y(i) ?? 0})`);
      const mid = y.bandwidth() / 2;
      rows.select('circle').attr('cx', b.x + 5).attr('cy', mid);
      names.attr('x', b.x + 16).attr('y', mid + fs * 0.35).attr('font-size', fs);
      counts.attr('x', b.x + nameW + countW - 2).attr('y', mid + fs * 0.35).attr('font-size', fs);
      bars.attr('y', y.bandwidth() * 0.12).attr('height', y.bandwidth() * 0.76);
      values.attr('y', mid + fs * 0.35).attr('font-size', fs);
      paint('snap');
    },
    update(shares, seats, motion) {
      const voteTotal = d3.sum(shares);
      const seatTotal = d3.sum(seats);
      seatCount = seats;
      gap = shares.map((s, i) => (100 * seats[i]!) / seatTotal - (100 * s) / voteTotal);
      paint(motion);
    },
  };
}
