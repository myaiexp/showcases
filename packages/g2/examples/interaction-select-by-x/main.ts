// Select a whole stack at one x: elementSelectByX on stacked bars
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('stateages.csv')).filter((d) => states.includes(d.state));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'interval',
      data,
      encode: { x: 'state', y: 'population', color: 'age' },
      transform: [{ type: 'stackY' }],
      axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
      legend: stage.preview ? false : undefined,
      state: { selected: { stroke: '#fff', lineWidth: 1.5 }, unselected: { opacity: 0.25 } },
      // A click on any segment selects every segment that shares its x: the whole state.
      interaction: { elementSelectByX: true },
    });
    await chart.render();

    if (stage.preview) {
      stage.every(1100, (i) => chart.emit('element:select', { data: { data: [{ state: states[i % states.length] }] } }));
    }
  });

export default mount;
