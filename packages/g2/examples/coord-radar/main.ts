// Two basketball players compared across five stats
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const fields = ['Points', 'Rebounds', 'Assists', 'Steals', 'Blocks'];
      const data = [
        { name: 'Player A', Points: 30.1, Rebounds: 6.2, Assists: 5.3, Steals: 2.3, Blocks: 0.8 },
        { name: 'Player B', Points: 27.0, Rebounds: 7.4, Assists: 7.4, Steals: 1.6, Blocks: 0.8 },
      ];
      const scales = Object.fromEntries(fields.map((_, i) => [`position${i === 0 ? '' : i}`, { domainMin: 0, nice: true }]));
      const axes = Object.fromEntries(
        fields.map((_, i) => [`position${i === 0 ? '' : i}`, { zIndex: 1, titleFontSize: 10, titleSpacing: 8, label: !stage.preview }]),
      );

      chart.options({
        type: 'line',
        data,
        coordinate: { type: 'radar' },
        encode: { position: fields, color: 'name' },
        style: { lineWidth: 2, strokeOpacity: 0.8 },
        scale: scales,
        axis: axes,
        interaction: { tooltip: { series: false } },
        legend: stage.preview ? false : undefined,
      } as any);
      await chart.render();
    },
  );

export default mount;
