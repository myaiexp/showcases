// A clustered network with forceLink
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { clusteredGraph, groupColors, type GLink, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { nodes, links } = clusteredGraph(stage.preview ? 3 : 4, stage.preview ? 7 : 14);
      const { context } = stage.canvas();
      const link = d3.forceLink<GNode, GLink>(links).id((d) => d.id).distance(30).iterations(1);
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).force('link', link).force('charge', d3.forceManyBody().strength(-45)).force('x', d3.forceX(width / 2).strength(0.04)).force('y', d3.forceY(height / 2).strength(0.06)),
      );
      const stretch = d3.scaleDiverging(d3.interpolateRdBu).domain([2.2, 1, 0]);
      let dist = 30, strength: number | null = null;
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        context.lineWidth = 1.6;
        for (const l of links as unknown as { source: GNode; target: GNode }[]) {
          const len = Math.hypot(l.source.x! - l.target.x!, l.source.y! - l.target.y!);
          context.strokeStyle = stretch(len / dist);
          context.beginPath(), context.moveTo(l.source.x!, l.source.y!), context.lineTo(l.target.x!, l.target.y!), context.stroke();
        }
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`distance(${dist}) · strength(${strength === null ? 'default' : strength.toFixed(2)}) · iterations(${link.iterations()})`, 8, 16);
      });
      // Until strength is set, forceLink uses its default: 1 / min(degree(source), degree(target)).
      const applyAll = (): void => {
        link.distance(dist);
        if (strength !== null) link.strength(strength);
        sim.alpha(0.7).restart();
      };
      if (stage.bar) {
        slider(stage.bar, 'distance', [5, 90, 1], dist, (v) => ((dist = v), applyAll()));
        slider(stage.bar, 'strength', [0, 1, 0.01], 0.3, (v) => ((strength = v), applyAll()));
        slider(stage.bar, 'iterations', [1, 10, 1], 1, (v) => (link.iterations(v), sim.alpha(0.7).restart()));
      } else {
        stage.every(2200, (i) => {
          dist = [30, 70, 12, 45][i % 4]!;
          strength = [0.5, 0.1, 1, 0.3][i % 4]!;
          applyAll();
        });
      }
    },
    { height: 460 },
  );

export default mount;
