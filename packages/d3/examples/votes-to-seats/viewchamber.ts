// The hemicycle: a dot per seat, recoloured in HCL as seats change hands
import * as d3 from 'd3';
import { chamberSeats, INNER, seatRadius } from './chamber.ts';
import { partyColor } from './data.ts';
import { chamberRadius, type Box } from './layout.ts';
import type { G, Motion } from './util.ts';

export interface Chamber {
  layout(box: Box, preview: boolean): void;
  update(owners: number[], gallagher: number, motion: Motion): void;
}

const number1 = d3.format('.1f');

export function createChamber(g: G, seatCount: number): Chamber {
  const seats = chamberSeats(seatCount);
  const rho = seatRadius(seatCount);
  const owner: number[] = seats.map(() => -1);
  let dot = 4;
  let shown = 0;
  const colorOf = (i: number): string => partyColor(owner[i]!);

  const outline = g.append('path').attr('class', 'vs-outline');
  const dots = g
    .selectAll<SVGCircleElement, number>('circle.vs-seat')
    .data(d3.range(seatCount), (i) => i as number)
    .join('circle')
    .attr('class', 'vs-seat')
    .attr('fill', '#2a2f38');
  const figure = g.append('text').attr('class', 'vs-gal').attr('text-anchor', 'middle');
  const caption = g.append('text').attr('class', 'vs-gal-label').attr('text-anchor', 'middle');

  return {
    layout(box) {
      const R = chamberRadius(box, rho);
      const cx = box.x + box.w / 2;
      const base = box.y + box.h - rho * R;
      dot = rho * R;
      dots
        .interrupt('pop')
        .attr('cx', (i) => cx + seats[i]!.x * R)
        .attr('cy', (i) => base - seats[i]!.y * R)
        .attr('r', dot);
      const pad = dot * 2;
      outline
        .attr('transform', `translate(${cx},${base + dot * 1.5})`)
        .attr(
          'd',
          d3
            .arc()
            .cornerRadius(Math.min(10, pad))({
            innerRadius: Math.max(0, INNER * R - pad),
            outerRadius: R + pad + dot,
            startAngle: -Math.PI / 2,
            endAngle: Math.PI / 2,
          }),
        );
      // The empty centre is a half disc: fit the number and its label inside it, shrinking to suit.
      const free = Math.max(4, INNER * R - dot * 1.4);
      const fits = (halfW: number, top: number): boolean => halfW * halfW + top * top <= free * free;
      let small = Math.max(7, Math.min(12, R * 0.07));
      let text = 'Gallagher index';
      const labelW = (t: string): number => t.length * small * 0.78;
      while (small > 7 && !fits(labelW(text) / 2, small + 2)) small -= 0.5;
      if (!fits(labelW(text) / 2, small + 2)) text = 'Gallagher';
      while (small > 6 && !fits(labelW(text) / 2, small + 2)) small -= 0.5;
      let big = Math.max(12, Math.min(40, R * 0.17));
      while (big > 12 && !fits(big * 1.2, small + 8 + big * 0.72)) big -= 1;
      figure
        .attr('x', cx)
        .attr('y', base - small - 8)
        .attr('font-size', big);
      caption
        .attr('x', cx)
        .attr('y', base - 2)
        .attr('font-size', small)
        .text(text);
    },
    update(owners, gallagher, motion) {
      const changed = new Set<number>();
      owners.forEach((o, i) => {
        if (owner[i] !== o) {
          owner[i] = o;
          changed.add(i);
        }
      });
      const moved = dots.filter((i) => changed.has(i));
      if (motion === 'snap') {
        moved.interrupt('flow').interrupt('pop').attr('fill', (i) => colorOf(i)).attr('r', dot);
      } else if (moved.size() > 0) {
        const step = motion === 'play' ? 4 : 1.5;
        const ms = motion === 'play' ? 700 : 340;
        moved
          .transition('flow')
          .delay((_, k) => k * step)
          .duration(ms)
          .attrTween('fill', function (i) {
            return d3.interpolateHcl(this.getAttribute('fill') ?? colorOf(i), colorOf(i));
          });
        if (motion === 'play') {
          moved
            .transition('pop')
            .delay((_, k) => k * step)
            .duration(ms * 0.3)
            .attr('r', dot * 1.55)
            .transition()
            .duration(ms * 0.6)
            .attr('r', dot);
        }
      }
      const from = shown;
      shown = gallagher;
      if (motion === 'play') {
        const mix = d3.interpolateNumber(from, gallagher);
        figure
          .transition('num')
          .duration(700)
          .textTween(() => (t) => number1(mix(t)));
      } else {
        figure.interrupt('num').text(number1(gallagher));
      }
    },
  };
}
