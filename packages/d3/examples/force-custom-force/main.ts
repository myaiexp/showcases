// Two hand-written forces: a centroid-pulling cluster force and a soft box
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
      const nodes = particles(stage.preview ? 90 : 220, 4, 13).map((d, i) => ({ ...d, x: 30 + ((i * 97) % (width - 60)), y: 30 + ((i * 53) % (height - 60)) }));
      const { context } = stage.canvas();
      let pull = 0.6;
      const m = 14;

      // A force is a function(alpha) with an optional initialize(nodes, random): here a closure over the nodes.
      function cluster(): d3.Force<GNode, undefined> {
        let all: GNode[] = [];
        const force = (alpha: number): void => {
          const sums = new Map<number, { x: number; y: number; n: number }>();
          for (const d of all) {
            const s = sums.get(d.group) ?? { x: 0, y: 0, n: 0 };
            s.x += d.x!;
            s.y += d.y!;
            s.n++;
            sums.set(d.group, s);
          }
          for (const d of all) {
            const s = sums.get(d.group)!;
            d.vx! += (s.x / s.n - d.x!) * pull * alpha * 0.3;
            d.vy! += (s.y / s.n - d.y!) * pull * alpha * 0.3;
          }
        };
        force.initialize = (n: GNode[]): void => void (all = n);
        return force;
      }
      function box(): d3.Force<GNode, undefined> {
        let all: GNode[] = [];
        const force = (): void => {
          for (const d of all) {
            if (d.x! < m + d.r) d.vx! += (m + d.r - d.x!) * 0.2;
            if (d.x! > width - m - d.r) d.vx! -= (d.x! - (width - m - d.r)) * 0.2;
            if (d.y! < m + d.r) d.vy! += (m + d.r - d.y!) * 0.2;
            if (d.y! > height - m - d.r) d.vy! -= (d.y! - (height - m - d.r)) * 0.2;
          }
        };
        force.initialize = (n: GNode[]): void => void (all = n);
        return force;
      }
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).alphaTarget(0.1).force('cluster', cluster()).force('box', box()).force('collide', d3.forceCollide<GNode>((d) => d.r + 1)).force('wander', (a: number) => {
          for (const d of nodes) {
            d.vx! += (Math.random() - 0.5) * a * 3;
            d.vy! += (Math.random() - 0.5) * a * 3;
          }
        }),
      );
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = '#233044';
        context.strokeRect(m, m, width - 2 * m, height - 2 * m);
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`simulation.force("cluster", fn) · pull ${pull.toFixed(2)}`, 8, 11);
      });
      if (stage.bar) slider(stage.bar, 'cluster pull', [0, 3, 0.05], pull, (v) => (pull = v));
      else stage.own(d3.timer((ms) => (pull = 1.5 + 1.5 * Math.sin(ms / 2000))));
    },
    { height: 460 },
  );

export default mount;
