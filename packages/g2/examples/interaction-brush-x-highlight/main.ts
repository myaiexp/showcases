// Brush along x to highlight a date range: brushXHighlight on a year of Seattle days
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('seattle-weather.csv')).filter((d) => d.date.getUTCFullYear() === 2014);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'date', y: 'temp_max', color: 'weather', size: 'precipitation', shape: 'point' },
      scale: { size: { range: [2, 9] } },
      style: { fillOpacity: 0.85 },
      axis: { y: { title: 'high (°C)' }, x: { title: false } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      state: { inactive: { opacity: 0.2 } },
      // brushXHighlight brushes the full height of the plot: only x matters.
      interaction: { brushXHighlight: true },
    });
    await chart.render();

    if (stage.preview) {
      // A selection names both axes in data units, so the brush spans the whole y domain.
      const yDomain = (chart.getScale() as any).y.getOptions().domain;
      const day = 864e5;
      const start = Date.UTC(2014, 0, 1);
      stage.every(250, (i) => {
        const from = start + ((i * 8) % 300) * day;
        chart.emit('brush:highlight', { data: { selection: [[new Date(from), new Date(from + 60 * day)], yDomain] } });
      });
    }
  });

export default mount;
