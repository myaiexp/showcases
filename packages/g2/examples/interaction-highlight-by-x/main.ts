// Highlight every bar at one x: elementHighlightByX on grouped bars
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('stateages.csv')).filter((d) => states.includes(d.state));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'interval',
      data,
      encode: { x: 'state', y: 'population', color: 'age' },
      // dodgeX sets each state's age groups side by side within the state's band.
      transform: [{ type: 'dodgeX' }],
      axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
      legend: stage.preview ? false : undefined,
      state: { active: { stroke: '#fff', lineWidth: 1 }, inactive: { opacity: 0.25 } },
      interaction: { elementHighlightByX: { background: true }, tooltip: { shared: true } },
    });
    await chart.render();

    if (stage.preview) {
      stage.every(1000, (i) => chart.emit('element:highlight', { data: { data: { state: states[i % states.length] } } }));
    }
  });

export default mount;
