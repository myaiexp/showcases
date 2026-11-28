// 300 particles charged by forceManyBody: strength through zero, theta
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { groupColors, particles, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const nodes = particles(stage.preview ? 120 : 300, 5, 4).map((d) => ({ ...d, r: 2 + d.r / 5 }));
      const { context } = stage.canvas();
      let s = -8;
      const charge = d3.forceManyBody<GNode>().strength(-8).distanceMax(400);
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).alphaTarget(0.2).force('charge', charge).force('collide', d3.forceCollide<GNode>((d) => d.r + 0.6))
          .force('center', d3.forceCenter(width / 2, height / 2)).force('x', d3.forceX(width / 2).strength(0.012)).force('y', d3.forceY(height / 2).strength(0.012)),
      );
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = s > 0 ? '#4cc9a0' : '#e76f51';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`strength(${s.toFixed(0)}) ${s > 0 ? 'attracts' : 'repels'} · theta ${charge.theta()} · distanceMin ${charge.distanceMin()} · distanceMax ${charge.distanceMax() === Infinity ? '∞' : charge.distanceMax()}`, 8, 16);
      });
      if (stage.bar) {
        slider(stage.bar, 'strength', [-40, 20, 1], -8, (v) => charge.strength((s = v)));
        slider(stage.bar, 'theta', [0.1, 2, 0.05], 0.9, (v) => charge.theta(v));
        slider(stage.bar, 'distanceMin', [1, 100, 1], 1, (v) => charge.distanceMin(v));
        slider(stage.bar, 'distanceMax', [20, 800, 10], 400, (v) => charge.distanceMax(v));
      } else {
        stage.own(d3.timer((ms) => charge.strength((s = -5 + 8 * Math.sin(ms / 1500)))));
      }
    },
    { height: 460 },
  );

export default mount;
