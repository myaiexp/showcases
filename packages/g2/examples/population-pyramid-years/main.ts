// A population pyramid through 150 years: timingKeyframe steps the US census decade by decade
import { Chart, type IntervalMark } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const rows = await csv('population.csv'); // year, age (0–90 by 5), sex (1 male, 2 female), people
      const years = [...new Set(rows.map((d) => d.year as number))];
      const max = Math.max(...rows.map((d) => d.people as number));

      // One keyframe per census year. Every bar keeps the same key (age and sex), so G2
      // animates it from one year's length to the next instead of redrawing.
      const frame = (year: number): IntervalMark => ({
        type: 'interval',
        theme: 'classicDark',
        data: rows.filter((d) => d.year === year),
        encode: {
          x: 'age',
          y: (d: any) => (d.sex === 1 ? -d.people : d.people),
          color: (d: any) => (d.sex === 1 ? 'male' : 'female'),
          key: (d: any) => `${d.age}-${d.sex}`,
        },
        coordinate: { transform: [{ type: 'transpose' }] },
        scale: {
          x: { type: 'band', domain: [...new Set(rows.map((d) => d.age))].reverse(), padding: 0.1 },
          y: { domain: [-max, max] },
          color: { domain: ['male', 'female'], range: ['#4ea1ff', '#ff7aa8'] },
        },
        axis: {
          x: { title: 'age' },
          y: { title: false, labelFormatter: (v: number) => `${Math.abs(v / 1e6)}M` },
        },
        title: { title: `United States, ${year}`, size: stage.preview ? 12 : 16 },
        legend: stage.preview ? false : { color: { position: 'top' } },
      });

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'timingKeyframe',
        direction: 'alternate',
        iterationCount: 'infinite',
        duration: 700,
        children: years.map(frame),
      });
      // An infinite keyframe never settles, so its render() promise is not awaited.
      void chart.render();
    },
    { replay: false, height: 480 },
  );

export default mount;
