// D3's module dependencies as a directed chord diagram with arrow ribbons
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { modules } from './modules.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const outer = Math.min(width, height) / 2 - (preview ? 30 : 92);
      const inner = outer - (preview ? 6 : 12);

      // matrix[i][j] = 1 when module i depends on module j: a flow from the user to the used.
      // Modules with no d3 dependency either way would be empty groups, so they are listed apart.
      const linked = modules.filter(([name, deps]) => deps.length > 0 || modules.some(([, d]) => d.includes(name)));
      const names = linked.map(([name]) => name);
      const matrix = linked.map(([, deps]) => names.map((n) => (deps.includes(n) ? 1 : 0)));
      const alone = modules.filter((m) => !linked.includes(m)).map(([name]) => name.replace('d3-', ''));

      const chords = d3.chordDirected().padAngle(10 / inner).sortSubgroups(d3.descending)(matrix);
      const arc = d3.arc<d3.ChordGroup>().innerRadius(inner).outerRadius(outer);
      const ribbon = d3.ribbonArrow<d3.Chord, d3.ChordSubgroup>().radius(inner - 1).padAngle(1 / inner).headRadius(preview ? 6 : 12);
      const color = d3.scaleOrdinal(names, d3.quantize(d3.interpolateTurbo, names.length + 2).slice(1));

      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [-width / 2, -height / 2, width, height])
        .attr('font-size', preview ? 7 : 11);

      const ribbons = svg
        .append('g')
        .attr('fill-opacity', 0.75)
        .selectAll('path')
        .data(chords)
        .join('path')
        .attr('d', ribbon)
        .attr('fill', (d) => color(names[d.source.index] ?? ''));
      ribbons.append('title').text((d) => `${names[d.source.index]} uses ${names[d.target.index]}`);

      const groups = svg.append('g').selectAll('g').data(chords.groups).join('g');
      groups.append('path').attr('d', arc).attr('fill', (d) => color(names[d.index] ?? ''));
      groups
        .append('text')
        .attr('dy', '0.35em')
        .attr('fill', 'currentColor')
        .attr('transform', (d) => {
          const a = (d.startAngle + d.endAngle) / 2;
          return `rotate(${(a * 180) / Math.PI - 90}) translate(${outer + 4})${a > Math.PI ? ' rotate(180)' : ''}`;
        })
        .attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? 'end' : null))
        .text((d) => (names[d.index] ?? '').replace('d3-', ''));

      if (!preview) {
        svg
          .append('text')
          .attr('y', height / 2 - 10)
          .attr('text-anchor', 'middle')
          .attr('fill', 'currentColor')
          .attr('opacity', 0.7)
          .text(`no d3 dependency either way: ${alone.join(', ')}`);
      }

      // Hovering a module keeps its own ribbons, in and out, and fades the rest.
      const focus = (i: number | null): void => {
        ribbons.attr('fill-opacity', (d) => (i === null || d.source.index === i || d.target.index === i ? 0.8 : 0.1));
      };
      groups.on('pointerenter', (_, d) => focus(d.index)).on('pointerleave', () => focus(null));
      stage.root.append(svg.node()!);

      // Cards step the focus round the circle.
      if (preview) stage.every(1300, (i) => focus(i % (names.length + 1) === names.length ? null : i % (names.length + 1)));
    },
    { height: 620 },
  );

export default mount;
