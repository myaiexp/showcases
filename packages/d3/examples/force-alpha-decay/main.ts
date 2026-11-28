// A network cooling down: the alpha curve beside it
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { clusteredGraph, groupColors, type GLink, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { nodes, links } = clusteredGraph(3, stage.preview ? 8 : 12);
      const { context } = stage.canvas();
      const plotW = stage.preview ? width * 0.34 : width * 0.3;
      const gw = width - plotW;
      const history: number[] = [];
      const maxPts = 360;

      const sim = stage.own(
        d3
          .forceSimulation<GNode>(nodes)
          .force('link', d3.forceLink<GNode, GLink>(links).id((d) => d.id).distance(28))
          .force('charge', d3.forceManyBody().strength(-40))
          .force('x', d3.forceX(gw / 2).strength(0.06))
          .force('y', d3.forceY(height / 2).strength(0.08))
          .force('center', d3.forceCenter(gw / 2, height / 2)),
      );
      const draw = (): void => {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = 'rgba(160,180,210,0.35)';
        context.beginPath();
        for (const l of links as unknown as { source: GNode; target: GNode }[]) context.moveTo(l.source.x!, l.source.y!), context.lineTo(l.target.x!, l.target.y!);
        context.stroke();
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        // The alpha chart: x is ticks since the last reheat, y is alpha (0-1), with alphaMin and alphaTarget lines.
        const x0 = gw + 14, y0 = 30, w = plotW - 24, h = height - 70;
        context.strokeStyle = '#2c3d55';
        context.strokeRect(x0, y0, w, h);
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
        context.fillText(`alpha ${sim.alpha().toFixed(3)}`, x0, 18);
        context.setLineDash([3, 3]);
        for (const [v, c] of [[sim.alphaMin(), '#e76f51'], [sim.alphaTarget(), '#4cc9a0']] as const) {
          context.strokeStyle = c;
          context.beginPath(), context.moveTo(x0, y0 + h * (1 - v)), context.lineTo(x0 + w, y0 + h * (1 - v)), context.stroke();
        }
        context.setLineDash([]);
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 2;
        context.beginPath();
        history.forEach((a, i) => (i ? context.lineTo(x0 + (i / maxPts) * w, y0 + h * (1 - a)) : context.moveTo(x0, y0 + h * (1 - a))));
        context.stroke();
        context.lineWidth = 1;
        context.fillStyle = '#7b8ca3';
        context.fillText('alphaMin', x0 + 2, y0 + h + 14);
      };
      sim.on('tick', () => {
        history.push(sim.alpha());
        if (history.length > maxPts) history.shift();
        draw();
      });
      const reheat = (): void => {
        history.length = 0;
        sim.alpha(1).restart();
      };
      if (stage.bar) {
        slider(stage.bar, 'alphaDecay', [0.001, 0.1, 0.001], sim.alphaDecay(), (v) => sim.alphaDecay(v));
        slider(stage.bar, 'velocityDecay', [0.05, 0.9, 0.01], sim.velocityDecay(), (v) => sim.velocityDecay(v));
        slider(stage.bar, 'alphaTarget', [0, 0.5, 0.01], 0, (v) => sim.alphaTarget(v).restart());
        button(stage.bar, 'alpha(1).restart()', reheat);
      } else {
        stage.every(2800, () => (sim.alphaDecay(0.03), reheat()));
      }
    },
    { height: 440 },
  );

export default mount;
