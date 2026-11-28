// chordDirected against chordTranspose on one matrix, switched with a button
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { districts, flows, palette } from '../../shared/a-chord-data.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const outer = Math.min(width, height) / 2 - (stage.preview ? 8 : 34);
      const inner = outer - 8;
      const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
      const ribbon = d3.ribbonArrow<d3.Chord, d3.ChordSubgroup>().radius(inner - 1).padAngle(1 / inner).headRadius(inner * 0.18);
      const label = svg.append('text').attr('x', -width / 2 + 10).attr('y', -height / 2 + 18).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 11 : 15).attr('font-weight', 600);
      const ribbons = svg.append('g').attr('fill-opacity', 0.7);
      const groups = svg.append('g');
      let transposed = false;

      function draw(): void {
        const layout = transposed ? d3.chordTranspose() : d3.chordDirected();
        const chords = layout.padAngle(0.06).sortSubgroups(d3.descending)(flows);
        label.text(transposed ? 'chordTranspose' : 'chordDirected');
        ribbons.selectAll<SVGPathElement, d3.Chord>('path').data(chords).join('path').attr('fill', (d) => palette[d.source.index]!).transition().duration(900).attr('d', (d) => ribbon(d) as unknown as string);
        groups.selectAll<SVGGElement, d3.ChordGroup>('g').data(chords.groups).join((enter) => {
          const g = enter.append('g');
          g.append('path');
          g.append('text').attr('dy', '0.35em').attr('display', stage.preview ? 'none' : null).attr('fill', 'currentColor').attr('font-size', stage.preview ? 9 : 12);
          return g;
        }).each(function (d) {
          const a = (d.startAngle + d.endAngle) / 2;
          const g = d3.select(this);
          g.select('path').attr('fill', palette[d.index]!).attr('d', arc(d));
          g.select('text').attr('transform', `rotate(${(a * 180) / Math.PI - 90}) translate(${outer + 6}) ${a > Math.PI ? 'rotate(180)' : ''}`).attr('text-anchor', a > Math.PI ? 'end' : 'start').text(districts[d.index]!);
        });
      }
      draw();
      const flip = (): void => ((transposed = !transposed), draw());
      stage.every(2200, flip);
      if (stage.bar) button(stage.bar, 'Transpose', flip);
    },
    { height: 520 },
  );

export default mount;
