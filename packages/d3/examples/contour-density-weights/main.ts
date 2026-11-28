// A few heavy points and many light ones
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface P { x: number; y: number; w: number }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLcg(33);
      const normal = d3.randomNormal.source(rnd);
      // Many light points spread on the left, a few heavy ones on the right.
      const light: P[] = d3.range(220).map(() => ({ x: normal(width * 0.3, width * 0.1)(), y: normal(height * 0.5, height * 0.18)(), w: 1 }));
      const heavy: P[] = d3.range(14).map(() => ({ x: normal(width * 0.72, width * 0.06)(), y: normal(height * 0.45, height * 0.1)(), w: 25 }));
      const data = [...light, ...heavy];
      const g = svg.append('g').attr('stroke-linejoin', 'round');
      svg.append('g').attr('fill', '#fff').attr('fill-opacity', 0.55).selectAll('circle').data(data).join('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', (d) => (d.w > 1 ? 3.5 : 1.3)).attr('fill', (d) => (d.w > 1 ? '#e9c46a' : '#fff'));
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const path = d3.geoPath();
      const color = d3.scaleSequential(d3.interpolateInferno);
      let useWeight = true, cell = 4;

      function draw(): void {
        const density = d3.contourDensity<P>().x((d) => d.x).y((d) => d.y).size([width, height]).bandwidth(14).cellSize(cell).thresholds(14);
        if (useWeight) density.weight((d) => d.w);
        const contours = density(data);
        color.domain([-0.15 * contours.length, contours.length]);
        label.text(`weight ${useWeight ? 'd => d.w' : '1'} · cellSize(${cell})`);
        g.selectAll<SVGPathElement, d3.ContourMultiPolygon>('path').data(contours, (d) => d.value).join('path').attr('d', path).attr('fill', (_, i) => color(i)).attr('fill-opacity', 0.75).attr('stroke', '#0b0f14').attr('stroke-width', 0.4);
      }
      draw();
      if (stage.bar) {
        toggle(stage.bar, 'use weight', useWeight, (v) => ((useWeight = v), draw()));
        slider(stage.bar, 'cellSize', [1, 32, 1], cell, (v) => ((cell = v), draw()));
      } else {
        stage.every(1200, (i) => {
          useWeight = i % 4 < 2;
          cell = [4, 16, 4, 28][i % 4]!;
          draw();
        });
      }
    },
    { height: 440 },
  );

export default mount;
