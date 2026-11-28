// Percent-stacked intervals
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
      const all = await csv('stateages.csv');
      const total = new Map<string, number>();
      for (const r of all) total.set(r.state, (total.get(r.state) ?? 0) + r.population);
      const top = [...total].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s]) => s);
      chart.options({
        type: 'interval',
        data: all.filter((r) => top.includes(r.state)),
        encode: { x: 'state', y: 'population', color: 'age' },
        transform: [{ type: 'stackY' }, { type: 'normalizeY' }],
        axis: { x: { title: false }, y: { labelFormatter: '.0%', title: false } },
        legend: stage.preview ? false : { color: { position: 'right' } },
      });
      await chart.render();
    },
  );

export default mount;
