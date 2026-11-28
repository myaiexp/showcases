// Arc diagram
import { Chart } from '@antv/g2';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const graph = await json<{ nodes: { id: string; group: number }[]; links: { source: string; target: string; value: number }[] }>('miserable.json');
      const nodes = graph.nodes.slice().sort((a, b) => a.group - b.group);
      const at = new Map(nodes.map((n, i) => [n.id, i]));
      const arcs = graph.links.flatMap((l, k) => {
        const a = at.get(l.source) ?? 0;
        const b = at.get(l.target) ?? 0;
        return Array.from({ length: 13 }, (_, s) => {
          const t = s / 12;
          return { x: a + (b - a) * t, y: Math.abs(b - a) * 0.5 * Math.sin(Math.PI * t), link: k };
        });
      });
      chart.options({
        type: 'view',
        axis: false,
        legend: false,
        scale: { x: { domain: [-1, nodes.length], nice: false } },
        children: [
          { type: 'line', data: arcs, encode: { x: 'x', y: 'y', series: 'link' }, style: { stroke: '#5b8ff9', strokeOpacity: 0.25, lineWidth: 0.8 }, tooltip: false },
          {
            type: 'point',
            data: nodes.map((n, i) => ({ ...n, x: i, y: 0 })),
            encode: { x: 'x', y: 'y', color: 'group', shape: 'point', size: 3.5 },
            scale: { color: { type: 'ordinal', palette: 'category10' } },
            tooltip: { title: 'id' },
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
