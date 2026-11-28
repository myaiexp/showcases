// The same bubbles regrouped by changing the accessors passed to forceX
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { groupColors, particles, type GNode } from '../../shared/a-force-data.ts';
import { createStage } from '../../shared/stage.ts';

const layouts = ['one cluster', 'columns by group', 'rows by size', 'grid: group × size'] as const;
type Layout = (typeof layouts)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const nodes = particles(stage.preview ? 90 : 220, 4, 21);
      const { context } = stage.canvas();
      const gx = d3.scalePoint(d3.range(4).map(String), [width * 0.15, width * 0.85]);
      const size = (d: GNode): number => (d.r < 5.5 ? 0 : 1);
      const fx = d3.forceX<GNode>(width / 2), fy = d3.forceY<GNode>(height / 2);
      const sim = stage.own(
        d3.forceSimulation<GNode>(nodes).force('x', fx).force('y', fy).force('collide', d3.forceCollide<GNode>((d) => d.r + 1)),
      );
      let layout: Layout = 'one cluster';
      let label = '';
      let str = 0.08;
      function set(l: Layout, strength = str): void {
        str = strength;
        layout = l;
        const col = (d: GNode): number => gx(String(d.group))!;
        const row = (d: GNode): number => height * (size(d) ? 0.7 : 0.3);
        if (l === 'one cluster') (fx.x(width / 2), fy.y(height / 2));
        else if (l === 'columns by group') (fx.x(col), fy.y(height / 2));
        else if (l === 'rows by size') (fx.x(width / 2), fy.y(row));
        else (fx.x(col), fy.y(row));
        fx.strength(strength);
        fy.strength(strength);
        label = `forceX(${l === 'one cluster' || l === 'rows by size' ? 'width / 2' : 'd => x(d.group)'}) · forceY(${l === 'one cluster' || l === 'columns by group' ? 'height / 2' : 'd => y(size)'})`;
        sim.alpha(0.8).restart();
      }
      sim.on('tick', () => {
        context.clearRect(0, 0, width, height);
        for (const d of nodes) {
          context.beginPath(), context.arc(d.x!, d.y!, d.r, 0, 2 * Math.PI);
          context.fillStyle = groupColors[d.group]!;
          context.fill();
        }
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 9 : 12}px ui-monospace, monospace`;
        context.fillText(label, 8, 16);
      });
      set('one cluster', 0.08);
      if (stage.bar) {
        select(stage.bar, 'layout', layouts, layout, (v) => set(v));
        slider(stage.bar, 'strength', [0.005, 0.5, 0.005], 0.08, (v) => set(layout, v));
      } else {
        stage.every(2400, (i) => set(layouts[(i + 1) % layouts.length]!));
      }
    },
    { height: 440 },
  );

export default mount;
