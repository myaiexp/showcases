// A y-up rose curve as a Polygon
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      // A shape in the maths convention: y grows upward. A flag-like notch on the right marks "up".
      const ring: [number, number][] = d3.range(0, 361, 2).map((a): [number, number] => {
        const t = (a * Math.PI) / 180;
        const r = 40 + 18 * Math.cos(5 * t) + (a < 30 || a > 330 ? 40 : 0);
        return [r * Math.cos(t), r * Math.sin(t) + 20 * Math.sin(t / 2)];
      });
      const shape: d3.GeoPermissibleObjects = { type: 'Polygon', coordinates: [ring] };
      const axes = svg.append('g').attr('stroke', '#233044');
      const fill = svg.append('path').attr('fill', mapColors.land).attr('stroke', '#a9d1b8').attr('stroke-width', 2).attr('stroke-linejoin', 'round');
      const up = svg.append('text').attr('text-anchor', 'middle').attr('fill', mapColors.accent).attr('font-size', stage.preview ? 11 : 14).attr('font-family', 'ui-monospace, monospace').text('▲ data y+');
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let reflect = true;

      function draw(): void {
        const p = d3.geoIdentity().reflectY(reflect).fitSize([width - 40, height - 60], shape);
        const [tx, ty] = p.translate();
        p.translate([tx + 20, ty + 40]);
        const path = d3.geoPath(p);
        fill.attr('d', path(shape));
        const [cx, cy] = path.centroid(shape);
        axes.selectAll('*').remove();
        axes.append('line').attr('x1', 20).attr('x2', width - 20).attr('y1', cy).attr('y2', cy);
        axes.append('line').attr('y1', 40).attr('y2', height - 20).attr('x1', cx).attr('x2', cx);
        up.attr('x', cx + 4).attr('y', reflect ? 58 : height - 24);
        label.text(`geoIdentity().reflectY(${reflect}).fitSize(…)`);
      }
      draw();
      if (stage.bar) toggle(stage.bar, 'reflectY', reflect, (v) => ((reflect = v), draw()));
      else stage.every(1500, () => ((reflect = !reflect), draw()));
    },
    { height: 400 },
  );

export default mount;
