// Each country's share of the total area on the sphere
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const names = ['geoMercator', 'geoEqualEarth', 'geoEquirectangular', 'geoNaturalEarth1'] as const;
type Name = (typeof names)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const m = { top: 28, right: 10, bottom: stage.preview ? 26 : 50, left: stage.preview ? 30 : 40 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const top = [...countries.features].filter((f) => f.properties.name !== 'Antarctica').sort((a, b) => d3.geoArea(b) - d3.geoArea(a)).slice(0, stage.preview ? 8 : 12);
      const trueTotal = d3.sum(top, (f) => d3.geoArea(f));
      const x0 = d3.scaleBand(top.map((f) => f.properties.name), [m.left, width - m.right]).padding(0.2);
      const x1 = d3.scaleBand(['sphere', 'projected'], [0, x0.bandwidth()]).padding(0.05);
      const y = d3.scaleLinear([0, 0.5], [height - m.bottom, m.top]);
      svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).ticks(4, '.0%').tickSize(-(width - m.left - m.right))).call((g) => g.select('.domain').remove()).selectAll('.tick line').attr('stroke-opacity', 0.25);
      svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).call(d3.axisBottom(x0).tickSizeOuter(0)).selectAll('text').attr('transform', 'rotate(-40)').style('text-anchor', 'end').attr('font-size', stage.preview ? 8 : 10);
      const label = svg.append('text').attr('x', m.left).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      if (!stage.preview) svg.append('rect').attr('x', width - 140).attr('y', 8).attr('width', 8).attr('height', 8).attr('fill', '#7d8da3');
      if (!stage.preview) svg.append('text').attr('x', width - 128).attr('y', 16).attr('fill', 'currentColor').attr('font-size', 10).text('geoArea');
      if (!stage.preview) svg.append('rect').attr('x', width - 78).attr('y', 8).attr('width', 8).attr('height', 8).attr('fill', '#e9c46a');
      if (!stage.preview) svg.append('text').attr('x', width - 66).attr('y', 16).attr('fill', 'currentColor').attr('font-size', 10).text('path.area');
      const groups = svg.append('g').selectAll('g').data(top).join('g').attr('transform', (f) => `translate(${x0(f.properties.name)},0)`);
      groups.append('rect').attr('class', 'sphere').attr('x', x1('sphere')!).attr('width', x1.bandwidth()).attr('fill', '#7d8da3').attr('y', (f) => y(d3.geoArea(f) / trueTotal)).attr('height', (f) => y(0) - y(d3.geoArea(f) / trueTotal));
      const projected = groups.append('rect').attr('x', x1('projected')!).attr('width', x1.bandwidth()).attr('fill', '#e9c46a').attr('y', y(0)).attr('height', 0);

      function show(name: Name): void {
        const p = d3[name]().fitSize([300, 300], { type: 'Sphere' });
        const path = d3.geoPath(p);
        const areas = top.map((f) => path.area(f));
        const total = d3.sum(areas);
        label.text(stage.preview ? name : `${name}: share of the twelve's total area`);
        projected.transition().duration(800).attr('y', (_, i) => y((areas[i]! / total))).attr('height', (_, i) => y(0) - y((areas[i]! / total)));
      }
      show('geoMercator');
      if (stage.bar) select(stage.bar, 'projection', names, 'geoMercator', show);
      else stage.every(2200, (i) => show(names[i % names.length]!));
    },
    { height: 420 },
  );

export default mount;
