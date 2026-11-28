// Hover: simulation.find(x, y, radius) picks the node under the pointer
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
      const nodes = particles(stage.preview ? 60 : 140, 5, 31);
      const { canvas, context } = stage.canvas();
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).alphaTarget(0.12).force('charge', d3.forceManyBody().strength(-6)).force('center', d3.forceCenter(width / 2, height / 2)).force('collide', d3.forceCollide<GNode>((d) => d.r + 3)).force('x', d3.forceX(width / 2).strength(0.03)).force('y', d3.forceY(height / 2).strength(0.04)),
      );
      let radius = 40;
      let pointer: [number, number] | null = null;
      canvas.addEventListener('pointermove', (e) => (pointer = d3.pointer(e)));
      canvas.addEventListener('pointerleave', () => (pointer = null));
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        const hit = pointer ? sim.find(pointer[0], pointer[1], radius) : undefined;
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = d === hit ? '#fff' : groupColors[d.group]!;
          context.globalAlpha = hit && d !== hit ? 0.45 : 1;
          context.fill();
        }
        context.globalAlpha = 1;
        if (pointer) {
          context.strokeStyle = hit ? '#e9c46a' : '#566a85';
          context.setLineDash([4, 3]);
          context.beginPath(), context.arc(pointer[0], pointer[1], radius, 0, 2 * Math.PI), context.stroke();
          context.setLineDash([]);
          if (hit) context.beginPath(), context.moveTo(...pointer), context.lineTo(hit.x!, hit.y!), (context.strokeStyle = '#fff'), context.stroke();
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(hit ? `find(…, ${radius}) → node ${hit.id}` : `find(…, ${radius}) → undefined`, 8, 16);
      });
      if (stage.bar) slider(stage.bar, 'radius', [5, 150, 1], radius, (v) => (radius = v));
      else {
        const ghost = stage.ghost();
        const path = d3.range(0, 2 * Math.PI, 0.3).map((a): [number, number] => [width / 2 + Math.cos(a) * width * 0.3, height / 2 + Math.sin(a * 2) * height * 0.28]);
        void (async () => {
          while (stage.alive) await ghost.glide(canvas, path, 6000);
        })();
      }
    },
    { height: 460 },
  );

export default mount;
