// Seattle weather as a calendar heatmap: a cell per day, weeks across, weekdays down
import { Chart } from '@antv/g2';
import { utcWeek, utcYear } from 'd3';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const fields = ['temp_max', 'temp_min', 'precipitation', 'wind'] as const;
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const weather = await csv('seattle-weather.csv');
    // Two derived fields place each day: its week of the year and its weekday.
    const data = weather
      .filter((d) => d.date.getUTCFullYear() === 2015)
      .map((d) => ({ ...d, week: utcWeek.count(utcYear(d.date), d.date), day: days[d.date.getUTCDay()] }));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (field: (typeof fields)[number]) => {
      chart.options({
        type: 'cell',
        data,
        encode: { x: 'week', y: 'day', color: field },
        scale: {
          y: { domain: days },
          color: { type: 'sequential', palette: field.startsWith('temp') ? 'turbo' : 'blues' },
        },
        style: { inset: 1, lineWidth: 0 },
        axis: {
          x: stage.preview ? false : { title: 'week of 2015', tickFilter: (_: unknown, i: number) => i % 4 === 0 },
          y: { title: false },
        },
        legend: stage.preview ? false : { color: { title: field, length: 240 } },
        animate: { enter: { type: 'fadeIn', duration: 1000 } },
        tooltip: { title: (d: any) => d.date.toISOString().slice(0, 10) },
      });
      return chart.render();
    };

    if (stage.bar) select(stage.bar, 'colour by', fields, 'temp_max', (v) => draw(v));
    await draw('temp_max');
  });

export default mount;
