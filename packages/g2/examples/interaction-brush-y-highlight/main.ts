// Brush along y to highlight a value band: brushYHighlight on a strip of athlete weights
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const sports = ['aquatics', 'athletics', 'gymnastics', 'judo', 'rowing', 'weightlifting', 'basketball', 'cycling'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('athletes.csv')).filter((d) => sports.includes(d.sport) && d.weight !== null && d.id % (stage.preview ? 8 : 3) === 0);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'sport', y: 'weight', color: 'sex', shape: 'point' },
      scale: { x: { domain: sports } },
      // jitterX spreads the points of each sport across its band so they do not pile up.
      transform: [{ type: 'jitterX' }],
      style: { r: 1.8, fillOpacity: 0.8 },
      axis: { y: { title: 'weight (kg)' }, x: { title: false } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      state: { inactive: { fill: '#444', opacity: 0.4 } },
      interaction: { brushYHighlight: true },
    });
    await chart.render();

    if (stage.preview) {
      // A selection names both axes in data units: here every sport, first to last.
      stage.every(250, (i) => {
        const y = 50 + 40 * (0.5 + 0.5 * Math.sin(i / 4));
        chart.emit('brush:highlight', { data: { selection: [[sports[0], sports[sports.length - 1]], [y, y + 14]] } });
      });
    }
  });

export default mount;
