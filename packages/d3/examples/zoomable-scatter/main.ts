// 40,000 points on canvas with d3-zoom, rescaled axes and quadtree hover
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Point = [x: number, y: number, cluster: number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const margin = { top: 10, right: 12, bottom: 22, left: 36 };

      // Seeded clusters: each a normal blob around its own centre, of its own spread.
      const random = d3.randomLcg(11);
      const gauss = d3.randomNormal.source(random)(0, 1);
      const spread = d3.randomUniform.source(random)(0.15, 0.9);
      const pick = d3.randomInt.source(random)(9);
      const centres = d3.range(9).map(() => [gauss() * 3, gauss() * 2, spread()] as const);
      const points: Point[] = d3.range(preview ? 5000 : 40000).map(() => {
        const c = pick();
        const [cx, cy, s] = centres[c] ?? [0, 0, 0.5];
        return [cx + gauss() * s, cy + gauss() * s * 0.7, c];
      });

      const x = d3.scaleLinear(d3.extent(points, (d) => d[0]) as [number, number], [margin.left, width - margin.right]).nice();
      const y = d3.scaleLinear(d3.extent(points, (d) => d[1]) as [number, number], [height - margin.bottom, margin.top]).nice();
      const color = d3.scaleOrdinal(d3.range(centres.length), d3.schemeSet3);
      // A quadtree in data space answers "which point is nearest the pointer?" without a scan.
      const tree = d3.quadtree(points, (d) => d[0], (d) => d[1]);

      const { context } = stage.canvas();
      const svg = d3.create('svg').attr('class', 'overlay').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const gx = svg.append('g').attr('transform', `translate(0,${height - margin.bottom})`);
      const gy = svg.append('g').attr('transform', `translate(${margin.left},0)`);
      const ring = svg.append('circle').attr('r', 6).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 1.5).attr('display', 'none');
      const note = svg.append('text').attr('x', width - margin.right - 4).attr('y', margin.top + 12).attr('text-anchor', 'end').attr('fill', 'currentColor');

      let zx = x;
      let zy = y;
      function draw(): void {
        context.clearRect(0, 0, width, height);
        context.save();
        context.beginPath();
        context.rect(margin.left, margin.top, width - margin.left - margin.right, height - margin.top - margin.bottom);
        context.clip();
        context.globalAlpha = 0.7;
        for (const [px, py, c] of points) {
          context.fillStyle = color(c);
          context.fillRect(zx(px) - 1, zy(py) - 1, 2, 2);
        }
        context.restore();
        gx.call(d3.axisBottom(zx).ticks(width / 80));
        gy.call(d3.axisLeft(zy).ticks(height / 50));
      }

      // The zoom transform never touches the points: it rescales the axes' scales, and the
      // canvas redraws from those.
      const zoom = d3
        .zoom<SVGSVGElement, undefined>()
        .scaleExtent([1, 60])
        .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
        .translateExtent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
        .on('zoom', ({ transform }: d3.D3ZoomEvent<SVGSVGElement, undefined>) => {
          zx = transform.rescaleX(x);
          zy = transform.rescaleY(y);
          note.text(`×${transform.k.toFixed(1)}`);
          draw();
        });
      svg.call(zoom);

      svg.on('pointermove', (event) => {
        const [mx, my] = d3.pointer(event);
        const r = zx.invert(mx + 10) - zx.invert(mx); // 10 px, in data units
        const p = tree.find(zx.invert(mx), zy.invert(my), r);
        ring.attr('display', p ? null : 'none').attr('cx', p ? zx(p[0]) : 0).attr('cy', p ? zy(p[1]) : 0);
        if (p) note.text(`cluster ${p[2] + 1} · (${p[0].toFixed(2)}, ${p[1].toFixed(2)})`);
      });

      draw();
      stage.root.append(svg.node()!);

      // Cards fly into one cluster after another with zoom.transform, and back out.
      if (preview) {
        stage.every(2400, (i) => {
          const [cx = 0, cy = 0] = centres[(i >> 1) % centres.length] ?? [];
          const k = 6;
          const t = i % 2 ? d3.zoomIdentity.translate(width / 2, height / 2).scale(k).translate(-x(cx), -y(cy)) : d3.zoomIdentity;
          svg.transition().duration(1800).call(zoom.transform, t);
        });
      }
    },
    { height: 520 },
  );

export default mount;
