// A big lon-lat box on an orthographic globe at different precisions
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const projection = d3.geoOrthographic().rotate([-20, -35]).fitExtent([[8, 24], [width - 8, height - 8]], { type: 'Sphere' });
      const path = d3.geoPath(projection);
      // Only four corners: everything between them is the projection's own sampling.
      const box: d3.ExtendedFeature<d3.GeoGeometryObjects, null> = { type: 'Feature', properties: null, geometry: { type: 'Polygon', coordinates: [[[-40, 10], [-40, 70], [80, 70], [80, 10], [-40, 10]]] } };
      svg.append('path').attr('d', path({ type: 'Sphere' })).attr('fill', mapColors.sea).attr('stroke', mapColors.line);
      svg.append('path').attr('d', path(d3.geoGraticule10())).attr('fill', 'none').attr('stroke', mapColors.grid);
      const shape = svg.append('path').attr('fill', mapColors.accent).attr('fill-opacity', 0.35).attr('stroke', mapColors.accent).attr('stroke-width', 1.5).attr('stroke-linejoin', 'round');
      const dots = svg.append('g').attr('fill', '#fff');
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');

      function draw(precision: number): void {
        projection.precision(precision);
        shape.attr('d', path(box));
        // geoStream pushes the polygon through the projection; the points that arrive are the sampled vertices.
        const pts: [number, number][] = [];
        d3.geoStream(box, projection.stream({ point: (x: number, y: number) => void pts.push([x, y]), lineStart() {}, lineEnd() {}, polygonStart() {}, polygonEnd() {}, sphere() {} }));
        dots.selectAll('circle').data(pts).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', stage.preview ? 1.4 : 2);
        label.text(`precision(${precision}) → ${pts.length} vertices`);
      }
      draw(5);
      if (stage.bar) slider(stage.bar, 'precision', [0, 30, 0.1], 5, draw);
      else stage.every(1100, (i) => draw([0, 30, 8, 0.3, 3, 15][i % 6]!));
    },
    { height: 440 },
  );

export default mount;
