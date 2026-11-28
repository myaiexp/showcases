// Population mapped to point size through a sqrt scale, so a bubble's area, not its radius, tracks the value
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select, slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const countries = await csv('gdp2.csv');
      const draw = (max: number, type: 'sqrt' | 'linear') => {
        chart.options({
          type: 'point',
          data: countries,
          encode: { x: 'GDP', y: 'LifeExpectancy', size: 'Population', color: 'continent' },
          scale: { x: { type: 'log' }, size: { type, range: [4, max] } },
          style: { fillOpacity: 0.6, lineWidth: 1 },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let max = 50;
      let type: 'sqrt' | 'linear' = 'sqrt';
      if (stage.bar) {
        select(stage.bar, 'size scale', ['sqrt', 'linear'] as const, type, (v) => void draw(max, (type = v)));
        slider(stage.bar, 'max size', [10, 80, 2], max, (v) => void draw((max = v), type));
      }
      await draw(max, type);
      if (stage.preview) stage.every(1300, (i) => draw(40, i % 2 ? 'linear' : 'sqrt'));
    },
  );

export default mount;
