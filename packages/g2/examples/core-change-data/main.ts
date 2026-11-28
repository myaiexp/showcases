// A bar chart that takes new data without being rebuilt
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const years = [...new Set((await csv('stateages.csv')).map((d) => d.age))] as string[];
      const all = await csv('stateages.csv');
      const rowsFor = (age: string) => all.filter((d) => d.age === age).sort((a, b) => b.population - a.population).slice(0, 8);
      chart.options({
        type: 'interval',
        data: rowsFor(years[0]!),
        encode: { x: 'state', y: 'population', color: 'state', key: 'state' },
        scale: { y: { domain: [0, 5e6] } },
        axis: { y: { labelFormatter: '~s' } },
        legend: false,
      });
      await chart.render();
      if (stage.bar) select(stage.bar, 'age group', years as readonly string[], years[0]!, (v) => chart.changeData(rowsFor(v)));
      let i = 0;
      stage.every(1600, () => chart.changeData(rowsFor(years[++i % years.length]!)));
    },
  );

export default mount;
