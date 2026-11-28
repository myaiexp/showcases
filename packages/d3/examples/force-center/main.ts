// A pack of bubbles that follows forceCenter, which orbits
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
      const nodes = particles(stage.preview ? 50 : 110, 4);
      const { canvas, context } = stage.canvas();
      const center = d3.forceCenter(width / 2, height / 2).strength(1);
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).alphaTarget(0.3).velocityDecay(0.25).force('center', center).force('collide', d3.forceCollide<GNode>((d) => d.r + 1.5)),
      );
      let pointer: [number, number] | null = null;
      canvas.addEventListener('pointermove', (e) => (pointer = d3.pointer(e)));
      canvas.addEventListener('pointerleave', () => (pointer = null));

      sim.on('tick', () => {
        const [cx, cy] = pointer ?? [width / 2 + Math.cos(performance.now() / 1300) * width * 0.16, height / 2 + Math.sin(performance.now() / 900) * height * 0.12];
        center.x(cx).y(cy);
        context.clearRect(0, 0, width, height);
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.strokeStyle = '#fff';
        context.beginPath(), context.moveTo(cx - 8, cy), context.lineTo(cx + 8, cy), context.moveTo(cx, cy - 8), context.lineTo(cx, cy + 8), context.stroke();
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`forceCenter(${Math.round(cx)}, ${Math.round(cy)}).strength(${center.strength().toFixed(2)})`, 8, 16);
      });
      if (stage.bar) slider(stage.bar, 'strength', [0.01, 1, 0.01], 1, (v) => center.strength(v));
    },
    { height: 440 },
  );

export default mount;
