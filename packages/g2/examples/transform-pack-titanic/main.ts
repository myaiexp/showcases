// Titanic passengers as grids of dots, one panel per class, the survivors first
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
      const titanic = await csv('titanic.csv');
      const draw = (padding: number, direction: 'col' | 'row') => {
        chart.options({
          type: 'facetRect',
          data: {
            type: 'inline',
            value: titanic,
            transform: [
              { type: 'sortBy', fields: ['survived'] },
              { type: 'map', callback: ({ survived, ...d }: any) => ({ ...d, survived: survived + '' }) },
            ],
          },
          encode: { x: 'pclass' },
          legend: stage.preview ? false : undefined,
          children: [
            {
              type: 'point',
              encode: { color: 'survived', shape: 'point', size: stage.preview ? 2 : 3 },
              transform: [{ type: 'pack', padding, direction }],
              legend: stage.preview ? false : { color: { labelFormatter: (d: string) => (d === '1' ? 'survived' : 'did not') } },
              tooltip: { title: '', items: ['pclass', 'survived'] },
            },
          ],
        });
        return chart.render();
      };
      let padding = 0;
      let direction: 'col' | 'row' = 'col';
      if (stage.bar) {
        slider(stage.bar, 'padding', [0, 8, 1], padding, (v) => void draw((padding = v), direction));
        select(stage.bar, 'direction', ['col', 'row'] as const, direction, (v) => void draw(padding, (direction = v)));
      }
      await draw(padding, direction);
      if (stage.preview) stage.every(1500, (i) => draw(i % 2 ? 3 : 0, i % 2 ? 'row' : 'col'));
    },
  );

export default mount;
