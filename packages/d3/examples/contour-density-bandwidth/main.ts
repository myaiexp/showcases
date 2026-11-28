// Three random clusters turned into density contours at a bandwidth you can
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const normal = d3.randomNormal.source(d3.randomLcg(8));
      const centres: [number, number, number][] = [[0.28, 0.35, 0.07], [0.7, 0.4, 0.1], [0.5, 0.78, 0.05]];
      const data = centres.flatMap(([cx, cy, s], c) => d3.range(c === 1 ? 260 : 150).map((): [number, number] => [normal(cx * width, s * width)(), normal(cy * height, s * width)()]));
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([0, 0.06]);
      const g = svg.append('g').attr('stroke-linejoin', 'round');
      svg.append('g').attr('fill', '#fff').attr('fill-opacity', 0.35).selectAll('circle').data(data).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 1.2);
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const path = d3.geoPath();
      let bw = 12;

      function draw(): void {
        const contours = d3.contourDensity<[number, number]>().x((d) => d[0]).y((d) => d[1]).size([width, height]).bandwidth(bw).thresholds(12)(data);
        // Thresholds are densities; scale the colour domain to the biggest one so it never washes out.
        color.domain([0, d3.max(contours, (c) => c.value)! * 1.1]);
        label.text(`bandwidth(${bw.toFixed(0)})  →  ${contours.length} contours`);
        g.selectAll<SVGPathElement, d3.ContourMultiPolygon>('path').data(contours, (d) => d.value).join('path').attr('d', path).attr('fill', (d) => color(d.value)).attr('fill-opacity', 0.55).attr('stroke', (d) => color(d.value)).attr('stroke-width', 0.8);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'bandwidth', [2, 60, 1], bw, (v) => ((bw = v), draw()));
      else stage.every(220, (i) => ((bw = 5 + 28 * (0.5 + 0.5 * Math.sin(i / 7))), draw()));
    },
    { height: 440 },
  );

export default mount;
