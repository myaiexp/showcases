// Daily Seattle temperatures on a time x scale
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select, slider, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const weather = await csv('seattle-weather.csv');
      const masks = ['YYYY-MM', 'MMM YY', 'MM/DD', 'YYYY'] as const;
      const draw = (mask: string, tickCount: number, utc: boolean) => {
        chart.options({
          type: 'line',
          data: weather,
          encode: { x: 'date', y: 'temp_max' },
          scale: { x: { type: 'time', mask, tickCount, utc, nice: true } },
          style: { lineWidth: 1.2 },
          axis: { y: { title: 'daily high (C)' } },
        });
        return chart.render();
      };
      let mask: string = masks[0];
      let count = 6;
      let utc = false;
      if (stage.bar) {
        select(stage.bar, 'mask', masks, masks[0], (v) => void draw((mask = v), count, utc));
        slider(stage.bar, 'tickCount', [2, 16, 1], count, (v) => void draw(mask, (count = v), utc));
        toggle(stage.bar, 'utc', utc, (v) => void draw(mask, count, (utc = v)));
      }
      await draw(mask, count, utc);
      if (stage.preview) stage.every(1100, (i) => draw(masks[i % masks.length]!, 4 + (i % 3), false));
    },
  );

export default mount;
