// The vote as a stacked bar with draggable dividers between neighbouring parties
import * as d3 from 'd3';
import { partyColor, PARTIES } from './data.ts';
import { moveDivider } from './election.ts';
import type { Box } from './layout.ts';
import { tween, type G, type Motion } from './util.ts';

let clips = 0;

export interface VoteBar {
  layout(bar: Box, title: Box): void;
  update(shares: number[], motion: Motion): void;
}

interface Options {
  preview: boolean;
  title: string;
  /** Called with the new shares on every drag step. */
  onChange(shares: number[]): void;
}

export function createVoteBar(g: G, opts: Options): VoteBar {
  const n = PARTIES.length;
  const clipId = `vs-clip-${clips++}`;
  const x = d3.scaleLinear().domain([0, 1]);
  let bar: Box = { x: 0, y: 0, w: 1, h: 1 };
  let shares: number[] = [];

  const title = g.append('text').attr('class', 'vs-section').text(opts.preview ? '' : opts.title);
  const clip = g.append('clipPath').attr('id', clipId).append('rect').attr('rx', 7);
  const body = g.append('g').attr('clip-path', `url(#${clipId})`);
  const segs = body
    .selectAll('rect')
    .data(d3.range(n))
    .join('rect')
    .attr('class', 'vs-seg-rect')
    .attr('fill', (i) => partyColor(i));
  const pcts = g
    .selectAll('text.vs-pct')
    .data(d3.range(n))
    .join('text')
    .attr('class', 'vs-pct')
    .attr('text-anchor', 'middle');
  const dividers = g
    .selectAll<SVGGElement, number>('g.vs-divider')
    .data(d3.range(n - 1))
    .join('g')
    .attr('class', 'vs-divider');
  const lines = dividers.append('line').attr('class', 'vs-divider-line');
  const grips = dividers.append('rect').attr('class', 'vs-grip').attr('width', 6).attr('rx', 3).attr('x', -3);
  const hits = opts.preview ? null : dividers.append('rect').attr('class', 'vs-hit').attr('width', 36).attr('x', -18);

  if (!opts.preview) {
    dividers.call(
      d3
        .drag<SVGGElement, number, { x: number; y: number }>()
        // Start from where the divider is, so the first move does not jump it to the pointer.
        .subject((_, i) => ({ x: x(d3.sum(shares.slice(0, i + 1))), y: 0 }))
        // event.x is in the bar's coordinates for mouse and touch alike (a TouchEvent has no clientX).
        .container(body.node()!)
        .on('start', function () {
          d3.select(this).classed('is-active', true);
        })
        .on('drag', (event: d3.D3DragEvent<SVGGElement, number, { x: number; y: number }>, i) => {
          shares = moveDivider(shares, i, x.invert(event.x));
          paint(shares, 'snap');
          opts.onChange(shares);
        })
        .on('end', function () {
          d3.select(this).classed('is-active', false);
        }),
    );
  }

  function paint(next: number[], motion: Motion): void {
    shares = next;
    const animate = motion === 'play';
    const starts = d3.cumsum([0, ...shares]);
    const w = (i: number): number => x(starts[i + 1]!) - x(starts[i]!);
    tween(segs, animate)
      .attr('x', (i) => x(starts[i]!))
      .attr('width', (i) => Math.max(0, w(i)))
      .attr('y', bar.y)
      .attr('height', bar.h);
    pcts
      .attr('y', bar.y + bar.h / 2 + 4)
      .text((i) => (w(i) >= 34 ? `${Math.round(shares[i]! * 100)}%` : ''));
    tween(pcts, animate).attr('x', (i) => (x(starts[i]!) + x(starts[i + 1]!)) / 2);
    tween(dividers, animate).attr('transform', (i) => `translate(${x(starts[i + 1]!)},0)`);
  }

  return {
    layout(b, t) {
      bar = b;
      x.range([b.x, b.x + b.w]);
      title.attr('x', t.x).attr('y', t.y + 17);
      clip.attr('x', b.x).attr('y', b.y).attr('width', b.w).attr('height', b.h);
      lines.attr('y1', b.y - 4).attr('y2', b.y + b.h + 4);
      grips.attr('y', b.y + b.h / 2 - 9).attr('height', 18);
      hits?.attr('y', b.y - 6).attr('height', b.h + 12);
      if (shares.length) paint(shares, 'snap');
    },
    update: (next, motion) => paint(next, motion),
  };
}
