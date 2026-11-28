// After rendering, getScaleByChannel returns the live scale of a channel
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { createLog } from '../../shared/core-log.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null && d.Miles_per_Gallon != null);
      const log = createLog(stage, 8);
      chart.options({
        type: 'point',
        data: cars,
        encode: { x: 'Horsepower', y: 'Miles_per_Gallon', color: 'Origin', size: 'Weight_in_lbs' },
        legend: false,
        axis: stage.preview ? { x: { title: false }, y: { title: false } } : undefined,
      });
      chart.on('afterrender', () => {
        const lines = (stage.preview ? ['x', 'y'] : ['x', 'y', 'color', 'size']).map((ch) => {
          const s = chart.getScaleByChannel(ch) as any;
          const fmt = (a: unknown[]) => a.slice(0, 2).map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : String(v))).join(', ');
          return `${ch.padEnd(5)} domain [${fmt(s.getOptions().domain)}] range [${fmt(s.getOptions().range)}]`;
        });
        log.set(lines.join('\n'));
      });
      await chart.render();
    },
  );

export default mount;
