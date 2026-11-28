// Stacked bar chart
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const all = await csv('stateages.csv'); // state, age, population
      const total = new Map<string, number>();
      for (const r of all) total.set(r.state, (total.get(r.state) ?? 0) + r.population);
      const top = [...total].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s]) => s);
      chart.options({
        type: 'interval',
        data: all.filter((r) => top.includes(r.state)),
        encode: { x: 'state', y: 'population', color: 'age' },
        transform: [{ type: 'stackY' }, { type: 'sortX', by: 'y', reverse: true }],
        axis: { x: { title: false }, y: { labelFormatter: '~s', title: false } },
        legend: stage.preview ? false : { color: { position: 'right' } },
        tooltip: { items: [{ channel: 'y', valueFormatter: '~s' }] },
      });
      await chart.render();
    },
  );

export default mount;
