// d3.chord on a symmetric matrix: group arcs, ribbons
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { districts, palette, sym } from '../../shared/a-chord-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const outer = Math.min(width, height) / 2 - (stage.preview ? 8 : 38);
      const inner = outer - (stage.preview ? 8 : 14);

      const chords = d3.chord().padAngle(0.05).sortSubgroups(d3.descending)(sym);
      const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
      const ribbon = d3.ribbon<d3.Chord, d3.ChordSubgroup>().radius(inner - 2);
      const color = (i: number): string => palette[i]!;

      const ribbons = svg.append('g').attr('fill-opacity', 0.7).selectAll('path').data(chords).join('path').attr('d', (d) => ribbon(d) as unknown as string).attr('fill', (d) => color(d.source.index)).attr('stroke', '#0b0f14').attr('stroke-width', 0.5);
      const groups = svg.append('g').selectAll('g').data(chords.groups).join('g');
      groups.append('path').attr('d', (d) => arc(d)).attr('fill', (d) => color(d.index));
      groups.append('text').attr('transform', (d) => {
        const a = (d.startAngle + d.endAngle) / 2;
        return `rotate(${(a * 180) / Math.PI - 90}) translate(${outer + 6}) ${a > Math.PI ? 'rotate(180)' : ''}`;
      }).attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? 'end' : 'start')).attr('dy', '0.35em').attr('display', stage.preview ? 'none' : null).attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12).text((d) => districts[d.index]!);

      function focus(i: number | null): void {
        ribbons.transition().duration(200).attr('fill-opacity', (d) => (i === null || d.source.index === i || d.target.index === i ? 0.75 : 0.06));
      }
      groups.on('pointerenter', (_, d) => focus(d.index)).on('pointerleave', () => focus(null));
      if (stage.preview) stage.every(1100, (n) => focus(n % 7 === 6 ? null : n % 6));
    },
    { height: 520 },
  );

export default mount;
