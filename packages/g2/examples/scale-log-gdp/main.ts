// Countries by GDP per head and life expectancy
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
      const countries = await csv('gdp2.csv'); // continent, Country, LifeExpectancy, GDP, Population
      const draw = (type: 'linear' | 'log', base: number) => {
        chart.options({
          type: 'point',
          data: countries,
          encode: { x: 'GDP', y: 'LifeExpectancy', color: 'continent', size: 'Population' },
          scale: { x: type === 'log' ? { type: 'log', base, nice: true } : { type: 'linear' }, size: { range: [4, 24] } },
          style: { fillOpacity: 0.6 },
          legend: stage.preview ? false : undefined,
          axis: { x: { title: 'GDP per head' }, y: { title: stage.preview ? false : 'life expectancy' } },
        });
        return chart.render();
      };
      let type: 'linear' | 'log' = 'log';
      let base = 10;
      if (stage.bar) {
        select(stage.bar, 'x scale', ['linear', 'log'] as const, type, (v) => void draw((type = v), base));
        select(stage.bar, 'base', ['2', '10', '100'] as const, '10', (v) => void draw(type, (base = Number(v))));
      }
      await draw(type, base);
      if (stage.preview) stage.every(1500, (i) => draw(i % 2 ? 'linear' : 'log', 10));
    },
  );

export default mount;
