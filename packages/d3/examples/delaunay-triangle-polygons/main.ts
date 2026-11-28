// trianglePolygons() joined to SVG paths, shaded by polygonArea
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLcg(18);
      const n = stage.preview ? 40 : 110;
      const base = d3.range(n).map((): [number, number] => [rnd() * width, rnd() * height]);
      const phase = base.map(() => rnd() * 6.28);
      const g = svg.append('g').attr('stroke-linejoin', 'round');
      const color = d3.scaleSequentialLog(d3.interpolatePlasma).domain([width * height / n * 3, 30]);
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').attr('paint-order', 'stroke').attr('stroke', '#0b0f14').attr('stroke-width', 3);

      stage.own(
        d3.timer((ms) => {
          const pts = base.map((p, i): [number, number] => [p[0] + Math.sin(ms / 1500 + phase[i]!) * 10, p[1] + Math.cos(ms / 1800 + phase[i]!) * 10]);
          const delaunay = d3.Delaunay.from(pts);
          const tris = Array.from(delaunay.trianglePolygons());
          label.text(`${tris.length} trianglePolygons()`);
          g.selectAll<SVGPathElement, [number, number][]>('path').data(tris).join('path')
            .attr('d', (t) => `M${t.slice(0, 3).join('L')}Z`)
            .attr('fill', (t) => color(Math.abs(d3.polygonArea(t.slice(0, 3)))))
            .attr('stroke', '#0b0f14').attr('stroke-width', 0.6);
        }),
      );
    },
    { height: 440 },
  );

export default mount;
