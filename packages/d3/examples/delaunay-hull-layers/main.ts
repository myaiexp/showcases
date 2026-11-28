// Onion layers: take delaunay.hullPolygon, remove those points, repeat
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
      const normal = d3.randomNormal.source(d3.randomLcg(4));
      const n = stage.preview ? 90 : 260;
      const pts = d3.range(n).map((): [number, number] => [normal(width / 2, width * 0.17)(), normal(height / 2, height * 0.2)()]);

      // Peel: the hull's own point indices come from delaunay.hull (a typed array of indices).
      const layers: { poly: [number, number][]; area: number }[] = [];
      let rest = pts.slice();
      while (rest.length >= 3) {
        const d = d3.Delaunay.from(rest);
        const poly = d.hullPolygon().slice(0, -1) as [number, number][];
        layers.push({ poly, area: Math.abs(d3.polygonArea(poly)) });
        const out = new Set(d.hull);
        const next = rest.filter((_, i) => !out.has(i));
        if (next.length === rest.length) break;
        rest = next;
      }
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, layers.length]);
      svg.append('g').attr('fill', '#fff').attr('fill-opacity', 0.6).selectAll('circle').data(pts).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 1.6);
      const hulls = svg.append('g').attr('fill-opacity', 0.1).attr('stroke-width', 2).attr('stroke-linejoin', 'round').selectAll('path').data(layers).join('path').attr('d', (l) => `M${l.poly.join('L')}Z`).attr('stroke', (_, i) => color(i)).attr('fill', (_, i) => color(i));
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#fff').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const show = (k: number): void => {
        hulls.attr('display', (_, i) => (i < k ? null : 'none'));
        label.text(`hull layer ${Math.min(k, layers.length)} of ${layers.length}${k ? ` · area ${Math.round(layers[Math.min(k, layers.length) - 1]!.area)}` : ''}`);
      };
      show(layers.length);
      if (stage.bar) slider(stage.bar, 'layers', [0, layers.length, 1], layers.length, show);
      else stage.every(300, (i) => show(i % (layers.length + 6)));
    },
    { height: 440 },
  );

export default mount;
