// A shared tooltip with crosshairs: every series at the hovered date in one tooltip
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('temperature-compare.csv'); // date, New York, San Francisco
    const long = data.flatMap((d) => [
      { date: d.date, city: 'New York', temp: d['New York'] },
      { date: d.date, city: 'San Francisco', temp: d['San Francisco'] },
    ]);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (crosshairsY: boolean) => {
      chart.options({
        type: 'line',
        data: long,
        encode: { x: 'date', y: 'temp', color: 'city', shape: 'smooth' },
        axis: { x: { title: false }, y: { title: '°F' } },
        legend: stage.preview ? false : { color: { position: 'top' } },
        tooltip: { title: (d: any) => d.date.toISOString().slice(0, 10), items: [{ channel: 'y', valueFormatter: '.1f' }] },
        interaction: {
          tooltip: {
            // crosshairs draws a rule at the pointer; X and Y switch each direction on its own.
            crosshairs: true,
            crosshairsX: true,
            crosshairsY,
            crosshairsStroke: '#f4bb51',
            crosshairsLineDash: [4, 4],
            marker: true,
            markerType: 'hollow',
          },
        },
      });
      return chart.render();
    };
    await draw(true);

    if (stage.bar) toggle(stage.bar, 'crosshairsY', true, (v) => draw(v));
    if (stage.preview) {
      // Cards pick dates for the tooltip with tooltip:show, walking through the year.
      const dates = [...new Set(data.map((d) => +d.date))];
      stage.every(160, (i) => {
        const x = new Date(dates[(i * 3) % dates.length]!);
        chart.emit('tooltip:show', { data: { data: { x } } });
      });
    }
  });

export default mount;
