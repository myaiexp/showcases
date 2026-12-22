// Drag a node: fx/fy follow the pointer while alphaTarget keeps the layout
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { clusteredGraph, groupColors, type GLink, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { nodes, links } = clusteredGraph(3, stage.preview ? 8 : 14, 6);
      const { canvas, context } = stage.canvas();
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).force('link', d3.forceLink<GNode, GLink>(links).id((d) => d.id).distance(26)).force('charge', d3.forceManyBody().strength(-60)).force('x', d3.forceX(width / 2).strength(0.05)).force('y', d3.forceY(height / 2).strength(0.07)),
      );
      let held: GNode | undefined;
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = 'rgba(160,180,210,0.4)';
        context.beginPath();
        for (const l of links as unknown as { source: GNode; target: GNode }[]) context.moveTo(l.source.x!, l.source.y!), context.lineTo(l.target.x!, l.target.y!);
        context.stroke();
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r + (d.fx != null ? 3 : 0), 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
          if (d.fx != null) {
            context.strokeStyle = '#fff';
            context.lineWidth = 2;
            context.stroke();
            context.lineWidth = 1;
          }
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(held ? `fx = ${Math.round(held.fx!)}, fy = ${Math.round(held.fy!)} · alphaTarget 0.3` : 'drag a node: fx / fy pin it', 8, 16);
      });
      d3.select(canvas).call(
        d3
          .drag<HTMLCanvasElement, unknown, GNode | undefined>()
          .subject((event) => sim.find(event.x, event.y, 24))
          .on('start', (event) => {
            if (!event.active) sim.alphaTarget(0.3).restart();
            held = event.subject;
            if (held) {
              held.fx = held.x;
              held.fy = held.y;
            }
          })
          .on('drag', (event) => {
            if (held) {
              held.fx = event.x;
              held.fy = event.y;
            }
          })
          .on('end', (event) => {
            if (!event.active) sim.alphaTarget(0);
            if (held) {
              held.fx = null;
              held.fy = null;
            }
            held = undefined;
          }),
      );

      if (stage.preview) {
        const ghost = stage.ghost();
        const loop = async (): Promise<void> => {
          await new Promise((r) => setTimeout(r, 1500));
          while (stage.alive) {
            const n = nodes[Math.floor(Math.random() * nodes.length)]!;
            const [x, y] = [n.x!, n.y!];
            const to: [number, number] = [Math.max(20, Math.min(width - 20, x + (Math.random() - 0.5) * 160)), Math.max(30, Math.min(height - 20, y + (Math.random() - 0.5) * 120))];
            await ghost.drag(canvas, [[x, y], [(x + to[0]) / 2, (y + to[1]) / 2], to], 900);
            await new Promise((r) => setTimeout(r, 900));
          }
        };
        void loop();
      }
    },
    { height: 460 },
  );

export default mount;
