// Global temperature anomalies with the time scale's domain clipped to a window of years by domainMin and domainMax, and nice rounding the ends
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const temps = await csv('temperatures.csv'); // date, value
      const draw = (from: number, to: number) => {
        chart.options({
          type: 'line',
          data: temps,
          encode: { x: 'date', y: 'value' },
          scale: { x: { type: 'time', domain: [new Date(from, 0, 1), new Date(to, 0, 1)], nice: true } },
          style: { lineWidth: 1.5 },
          axis: { y: { title: 'anomaly (C)' } },
        });
        return chart.render();
      };
      let from = 1880;
      let to = 2020;
      if (stage.bar) {
        slider(stage.bar, 'from', [1880, 2000, 5], from, (v) => void draw((from = Math.min(v, to - 10)), to));
        slider(stage.bar, 'to', [1900, 2022, 2], to, (v) => void draw(from, (to = Math.max(v, from + 10))));
      }
      await draw(from, to);
      if (stage.preview) stage.every(1200, (i) => draw(1880 + (i % 4) * 30, 1960 + (i % 4) * 20));
    },
  );

export default mount;
