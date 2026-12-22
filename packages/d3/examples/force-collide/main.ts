// A bubble pack under forceCollide, with radius padding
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
      const nodes = particles(stage.preview ? 70 : 180, 4);
      const { canvas, context } = stage.canvas();
      let pad = 1;
      const collide = d3.forceCollide<GNode>((d) => d.r * (stage.preview ? 1.2 : 1.5) + pad).strength(1).iterations(1);
      const sim = stage.own(
        d3
          .forceSimulation<GNode>(nodes)
          .force('x', d3.forceX<GNode>(width / 2).strength(0.04))
          .force('y', d3.forceY<GNode>(height / 2).strength(0.04))
          .force('collide', collide),
      );
      // The pointer is a heavy disc: node positions inside it are pushed out through fx/fy-free velocity.
      let pointer: [number, number] | null = null;
      canvas.addEventListener('pointermove', (e) => (pointer = d3.pointer(e)));
      canvas.addEventListener('pointerleave', () => (pointer = null));
      const push = (): void => {
        if (!pointer) return;
        for (const d of nodes) {
          const dx = d.x! - pointer[0], dy = d.y! - pointer[1];
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 60) {
            d.vx = (d.vx ?? 0) + (dx / dist) * 2;
            d.vy = (d.vy ?? 0) + (dy / dist) * 2;
          }
        }
      };
      sim.on('tick', () => {
        push();
        context.clearRect(0, 0, width, height);
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r * (stage.preview ? 1.2 : 1.5), 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.globalAlpha = 0.85;
          context.fill();
        }
        context.globalAlpha = 1;
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`strength ${collide.strength().toFixed(2)} · iterations ${collide.iterations()} · padding ${pad}`, 8, 16);
      });
      const set = (s: number, it: number, p: number): void => {
        collide.strength(s).iterations(it);
        pad = p;
        collide.radius((d) => d.r * (stage.preview ? 1.2 : 1.5) + pad);
        sim.alpha(0.6).restart();
      };
      if (stage.bar) {
        slider(stage.bar, 'strength', [0, 1, 0.05], 1, (v) => set(v, collide.iterations(), pad));
        slider(stage.bar, 'iterations', [1, 8, 1], 1, (v) => set(collide.strength(), v, pad));
        slider(stage.bar, 'padding', [0, 12, 1], 1, (v) => set(collide.strength(), collide.iterations(), v));
      } else {
        stage.every(2000, (i) => set([1, 0.15, 1, 0.5][i % 4]!, [1, 1, 4, 2][i % 4]!, [1, 1, 4, 1][i % 4]!));
      }
    },
    { height: 460 },
  );

export default mount;
