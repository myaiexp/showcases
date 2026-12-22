// A lopsided star: polygonCentroid against the plain vertex mean
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) * 0.36;
      const cx = width / 2, cy = height / 2 + 8;
      const shape = svg.append('path').attr('fill', '#4c9be8').attr('fill-opacity', 0.35).attr('stroke', '#9cc8f5').attr('stroke-width', 2).attr('stroke-linejoin', 'round');
      const mean = svg.append('circle').attr('r', 5).attr('fill', '#7d8da3').attr('stroke', '#fff');
      const centroid = svg.append('circle').attr('r', 6).attr('fill', '#e9c46a').attr('stroke', '#fff');
      const label = svg.append('text').attr('x', 8).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace').text('grey: vertex mean · gold: polygonCentroid');
      let inner = 0.4, flip = false, lopsided = 0.8;

      function draw(): void {
        // Ten points; the east half is dense and the west half sparse: lopsided on purpose.
        let pts = d3.range(14).map((i): [number, number] => {
          const a = (i / 14) * 2 * Math.PI;
          const east = Math.cos(a) > 0;
          const r = (i % 2 ? inner : 1) * R * (east ? 1 : 1 - lopsided * 0.45);
          return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        });
        if (flip) pts = pts.reverse();
        shape.attr('d', `M${pts.join('L')}Z`);
        const c = d3.polygonCentroid(pts);
        const m = [d3.mean(pts, (p) => p[0])!, d3.mean(pts, (p) => p[1])!];
        mean.attr('cx', m[0]!).attr('cy', m[1]!);
        centroid.attr('cx', c[0]).attr('cy', c[1]);
        label.text(`polygonArea = ${d3.polygonArea(pts).toFixed(0)}  (${flip ? 'reversed' : 'as built'})`);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'inner radius', [0.1, 1, 0.01], inner, (v) => ((inner = v), draw()));
        slider(stage.bar, 'lopsided', [0, 1.5, 0.05], lopsided, (v) => ((lopsided = v), draw()));
        toggle(stage.bar, 'reverse vertex order', flip, (v) => ((flip = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          inner = 0.5 + 0.4 * Math.sin(ms / 900);
          flip = Math.floor(ms / 2500) % 2 === 1;
          draw();
        }));
      }
    },
    { height: 420 },
  );

export default mount;
