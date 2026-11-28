// timer.restart: reusing one timer
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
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
      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) / 2 - 24;
      const ball = svg.append('circle').attr('r', 9).attr('fill', '#ffd60a');
      const trail: [number, number][] = [];
      const trailPath = svg.append('path').attr('fill', 'none').attr('stroke', '#ffd60a').attr('stroke-opacity', 0.35).attr('stroke-width', 2);
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      const motions: [string, (t: number) => [number, number]][] = [
        ['orbit', (t) => [cx + R * Math.cos(t / 500), cy + R * Math.sin(t / 500)]],
        ['bounce', (t) => [cx + R * Math.sin(t / 900), cy + R * Math.abs(Math.cos(t / 450)) * 0.8 - R * 0.4]],
        ['spiral', (t) => [cx + R * ((t % 4000) / 4000) * Math.cos(t / 250), cy + R * ((t % 4000) / 4000) * Math.sin(t / 250)]],
        ['lissajous', (t) => [cx + R * Math.sin(t / 400), cy + R * 0.7 * Math.sin(t / 300 + 1)]],
      ];
      let k = 0;
      // one timer for the whole life of the example; restart gives it a new callback
      const timer = stage.own(d3.timer(() => undefined));
      function next(): void {
        const [name, f] = motions[k++ % motions.length]!;
        trail.length = 0;
        label.text(`timer.restart(${name})`);
        timer.restart((elapsed) => {
          const p = f(elapsed);
          ball.attr('cx', p[0]).attr('cy', p[1]);
          trail.push(p);
          if (trail.length > 90) trail.shift();
          trailPath.attr('d', d3.line()(trail));
        });
      }
      next();
      if (stage.bar) button(stage.bar, 'restart with the next callback', next);
      stage.every(stage.preview ? 3000 : 4500, next);
    },
    { height: 380 },
  );

export default mount;
