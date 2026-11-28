// An area and a bar set filled with gradients written as strings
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
      const prices = (await csv('stocks.csv')).filter((d) => d.symbol === 'GOOG');
      const kinds = ['linear', 'radial'] as const;
      const draw = (kind: (typeof kinds)[number]) => {
        chart.clear();
        chart.options(
          kind === 'linear'
            ? {
                type: 'area',
                data: prices,
                encode: { x: (d: any) => new Date(d.date), y: 'price' },
                style: { fill: 'l(270) 0:#0b1d3a 0.5:#4a90d9 1:#8fd3ff' },
              }
            : {
                type: 'interval',
                data: [{ g: 'Sports', v: 30 }, { g: 'Strategy', v: 115 }, { g: 'Action', v: 120 }, { g: 'Shooter', v: 350 }, { g: 'Other', v: 150 }],
                encode: { x: 'g', y: 'v' },
                style: { fill: 'r(0.5, 0.5, 0.1) 0:#ffffff 1:#1890ff' },
              },
        );
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'gradient', kinds, 'linear', (v) => void draw(v));
      await draw('linear');
      if (stage.preview) stage.every(2400, (i) => draw(kinds[i % 2]!));
    },
  );

export default mount;
