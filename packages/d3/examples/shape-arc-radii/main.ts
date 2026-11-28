// Arc: radii, angles and centroid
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
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) / 2 - 14;
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const guides = g.append('g').attr('fill', 'none').attr('stroke', '#ffffff40').attr('stroke-dasharray', '3 4');
      const inner = guides.append('circle');
      const outer = guides.append('circle');
      const rays = guides.append('path');
      const path = g.append('path').attr('fill', '#4cc9f0').attr('fill-opacity', 0.85).attr('stroke', '#fff');
      const dot = g.append('circle').attr('r', 5).attr('fill', '#f72585');
      const note = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);

      function draw(r0: number, r1: number, a0: number, a1: number): void {
        const arc = d3.arc().innerRadius(r0).outerRadius(r1).startAngle(a0).endAngle(a1);
        path.attr('d', arc({} as d3.DefaultArcObject));
        const [cx, cy] = arc.centroid({} as d3.DefaultArcObject);
        dot.attr('cx', cx).attr('cy', cy);
        inner.attr('r', r0);
        outer.attr('r', r1);
        rays.attr('d', `M${Math.sin(a0) * r0},${-Math.cos(a0) * r0}L${Math.sin(a0) * R},${-Math.cos(a0) * R}M${Math.sin(a1) * r0},${-Math.cos(a1) * r0}L${Math.sin(a1) * R},${-Math.cos(a1) * R}`);
        note.text(stage.preview ? `start ${a0.toFixed(2)} · end ${a1.toFixed(2)}` : `arc().innerRadius(${r0.toFixed(0)}).outerRadius(${r1.toFixed(0)}).startAngle(${a0.toFixed(2)}).endAngle(${a1.toFixed(2)})`);
      }
      if (stage.bar) {
        let v = [R * 0.4, R * 0.9, -0.6, 2.2];
        const set = (i: number) => (x: number): void => { v[i] = x; draw(v[0]!, v[1]!, v[2]!, v[3]!); };
        slider(stage.bar, 'innerRadius', [0, Math.round(R), 1], v[0]!, set(0));
        slider(stage.bar, 'outerRadius', [1, Math.round(R), 1], v[1]!, set(1));
        slider(stage.bar, 'startAngle', [-6.28, 6.28, 0.01], v[2]!, set(2));
        slider(stage.bar, 'endAngle', [-6.28, 6.28, 0.01], v[3]!, set(3));
        draw(v[0]!, v[1]!, v[2]!, v[3]!);
        v = [...v];
      } else {
        stage.own(d3.timer((t) => draw(R * (0.35 + 0.25 * Math.sin(t / 1300)), R * 0.9, -0.5 + 0.6 * Math.sin(t / 1700), 2.2 + 1.2 * Math.sin(t / 900))));
      }
    },
    { height: 420 },
  );

export default mount;
