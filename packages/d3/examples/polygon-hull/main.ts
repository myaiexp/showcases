// polygonHull of drifting, draggable points, with area and perimeter read-outs
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Pt = [number, number] & { vx?: number; vy?: number; phase?: number };

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLcg(9);
      const pts: Pt[] = d3.range(stage.preview ? 14 : 20).map(() => {
        const p: Pt = [width * (0.25 + 0.5 * rnd()), height * (0.22 + 0.56 * rnd())];
        p.phase = rnd() * 6.28;
        return p;
      });
      const home = pts.map((p) => [...p] as [number, number]);
      const hull = svg.append('path').attr('fill', '#4cc9a0').attr('fill-opacity', 0.15).attr('stroke', '#4cc9a0').attr('stroke-width', 2.5).attr('stroke-linejoin', 'round');
      const dots = svg.append('g').selectAll<SVGCircleElement, Pt>('circle').data(pts).join('circle').attr('r', stage.preview ? 4 : 6).attr('cursor', 'grab');
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const held = new Set<Pt>();
      dots.call(d3.drag<SVGCircleElement, Pt>().on('start', (_, d) => held.add(d)).on('drag', (e, d) => {
        d[0] = e.x;
        d[1] = e.y;
      }).on('end', (e, d) => (held.delete(d), (home[pts.indexOf(d)] = [e.x, e.y]))));

      stage.own(
        d3.timer((ms) => {
          pts.forEach((p, i) => {
            if (held.has(p)) return;
            p[0] = home[i]![0] + Math.cos(ms / 1100 + p.phase!) * 12;
            p[1] = home[i]![1] + Math.sin(ms / 1300 + p.phase!) * 12;
          });
          const h = d3.polygonHull(pts);
          const onHull = new Set(h ?? []);
          hull.attr('d', h ? `M${h.join('L')}Z` : null);
          dots.attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('fill', (d) => (onHull.has(d) ? '#4cc9a0' : '#7d8da3'));
          label.text(h ? `polygonHull: ${h.length} of ${pts.length} · area ${Math.round(Math.abs(d3.polygonArea(h)))} · length ${Math.round(d3.polygonLength(h))}` : 'polygonHull → null');
        }),
      );
    },
    { height: 440 },
  );

export default mount;
