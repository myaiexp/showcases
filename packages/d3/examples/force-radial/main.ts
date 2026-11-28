// Concentric rings: one forceRadial whose radius depends on the node's group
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
      const nodes = particles(stage.preview ? 100 : 240, 4, 5).map((d) => ({ ...d, r: 2.5 + d.r / 4 }));
      const { context } = stage.canvas();
      const R = Math.min(width, height) / 2 - 12;
      let spread = 1, str = 0.9;
      const radial = d3.forceRadial<GNode>((d) => R * (0.2 + 0.26 * d.group) * spread, width / 2, height / 2).strength(0.9);
      const sim = stage.own(d3.forceSimulation<GNode>(nodes).alphaTarget(0.05).force('radial', radial).force('collide', d3.forceCollide<GNode>((d) => d.r + 0.8)));
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = '#233044';
        for (let g = 0; g < 4; g++) context.beginPath(), context.arc(width / 2, height / 2, R * (0.2 + 0.26 * g) * spread, 0, 2 * Math.PI), context.stroke();
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`forceRadial(d => R(d.group)).strength(${str.toFixed(2)})`, 8, 16);
      });
      if (stage.bar) {
        slider(stage.bar, 'strength', [0.01, 1, 0.01], 0.9, (v) => (radial.strength((str = v)), sim.alpha(0.5).restart()));
        slider(stage.bar, 'ring spread', [0.4, 1.3, 0.01], 1, (v) => ((spread = v), radial.radius((d) => R * (0.2 + 0.26 * d.group) * spread), sim.alpha(0.5).restart()));
      } else {
        stage.own(d3.timer((ms) => ((spread = 0.8 + 0.2 * Math.sin(ms / 1500)), radial.radius((d) => R * (0.2 + 0.26 * d.group) * spread))));
      }
    },
    { height: 460 },
  );

export default mount;
