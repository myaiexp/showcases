// chordDirected + ribbonArrow: one arrowed ribbon per direction of the matrix
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { districts, flows, palette } from '../../shared/a-chord-data.ts';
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
      const inner = outer - (stage.preview ? 6 : 10);

      const chords = d3.chordDirected().padAngle(0.06).sortSubgroups(d3.descending)(flows);
      const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
      const ribbon = d3.ribbonArrow<d3.Chord, d3.ChordSubgroup>().radius(inner - 1).padAngle(1 / inner).headRadius(inner * 0.18);

      const ribbons = svg.append('g').attr('fill-opacity', 0.65).selectAll('path').data(chords).join('path').attr('d', (d) => ribbon(d) as unknown as string).attr('fill', (d) => palette[d.source.index]!).attr('stroke', '#0b0f14').attr('stroke-width', 0.4);
      ribbons.append('title').text((d) => `${districts[d.source.index]} → ${districts[d.target.index]}: ${d.source.value}k`);
      const groups = svg.append('g').selectAll('g').data(chords.groups).join('g');
      groups.append('path').attr('d', (d) => arc(d)).attr('fill', (d) => palette[d.index]!);
      groups.append('text').attr('transform', (d) => {
        const a = (d.startAngle + d.endAngle) / 2;
        return `rotate(${(a * 180) / Math.PI - 90}) translate(${outer + 6}) ${a > Math.PI ? 'rotate(180)' : ''}`;
      }).attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? 'end' : 'start')).attr('dy', '0.35em').attr('display', stage.preview ? 'none' : null).attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12).text((d) => districts[d.index]!);

      // Only the flows that leave one district are kept bright; the highlight walks round the groups.
      const focus = (i: number | null): void => {
        ribbons.transition().duration(250).attr('fill-opacity', (d) => (i === null || d.source.index === i ? 0.8 : 0.07));
      };
      groups.on('pointerenter', (_, d) => focus(d.index)).on('pointerleave', () => focus(null));
      stage.every(1300, (n) => focus(n % 7 === 6 ? null : n % 6));
      if (!stage.preview) svg.append('text').attr('x', -width / 2 + 12).attr('y', -height / 2 + 20).attr('fill', '#9db4d0').attr('font-size', 12).text('arrow head = destination · hover a district to see where its trips go');
    },
    { height: 520 },
  );

export default mount;
