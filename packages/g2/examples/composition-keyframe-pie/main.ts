// A bar chart that rolls up into a pie: timingKeyframe morphs bars into slices by key
import { Chart, type IntervalMark } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const data = (await csv('alphabet.csv')).sort((a, b) => b.frequency - a.frequency).slice(0, 10);
      const common = { type: 'interval', theme: 'classicDark', data, legend: false } as const;
      const bars: IntervalMark = {
        ...common,
        encode: { x: 'letter', y: 'frequency', color: 'letter', key: 'letter' },
        axis: { y: { labelFormatter: '.0%', title: false }, x: { title: false } },
      };
      const pie: IntervalMark = {
        ...common,
        // The same marks, keyed by letter, stacked and wrapped by a theta coordinate.
        encode: { y: 'frequency', color: 'letter', key: 'letter' },
        transform: [{ type: 'stackY' }],
        coordinate: { type: 'theta', innerRadius: 0.3 },
        style: { stroke: '#18181b', lineWidth: 1 },
        labels: [{ text: 'letter', style: { fill: '#fff', fontWeight: 'bold' } }],
      };

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({ type: 'timingKeyframe', direction: 'alternate', iterationCount: 'infinite', duration: 1500, children: [bars, pie] });
      void chart.render(); // an infinite keyframe never settles
    },
    { replay: false },
  );

export default mount;
