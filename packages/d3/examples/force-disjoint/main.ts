// Four disconnected graphs
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
import { clusteredGraph, groupColors, type GLink, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      // clusteredGraph joins its groups with one link each; dropping those leaves four components.
      const g = clusteredGraph(4, stage.preview ? 6 : 9, 14);
      const links: GLink[] = g.links.filter((l) => String(l.source).split('-')[0] === String(l.target).split('-')[0]);
      const nodes = g.nodes;
      const { context } = stage.canvas();
      const x = d3.forceX(width / 2).strength(0.06), y = d3.forceY(height / 2).strength(0.06);
      const sim = stage.own(d3.forceSimulation<GNode>(nodes).force('link', d3.forceLink<GNode, GLink>(links).id((d) => d.id).distance(22)).force('charge', d3.forceManyBody().strength(-40)).force('x', x).force('y', y));
      let held = true;
      const scene = (): void => {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = 'rgba(160,180,210,0.45)';
        context.beginPath();
        for (const l of links as unknown as { source: GNode; target: GNode }[]) context.moveTo(l.source.x!, l.source.y!), context.lineTo(l.target.x!, l.target.y!);
        context.stroke();
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = held ? '#4cc9a0' : '#e76f51';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(held ? 'forceX + forceY hold the components in view' : 'no positioning force: components escape', 8, 16);
      };
      sim.on('tick', scene);
      const set = (on: boolean): void => {
        held = on;
        x.strength(on ? 0.06 : 0);
        y.strength(on ? 0.06 : 0);
        sim.alphaTarget(0.1).restart();
      };
      set(true);
      if (stage.bar) toggle(stage.bar, 'forceX / forceY', true, set);
      else
        stage.every(3500, (i) => {
          if (i % 2) set(false);
          else {
            // Bring everything home again after the escape.
            for (const d of nodes) {
              d.x = width / 2 + (Math.random() - 0.5) * 30;
              d.y = height / 2 + (Math.random() - 0.5) * 30;
            }
            set(true);
          }
        });
    },
    { height: 440 },
  );

export default mount;
