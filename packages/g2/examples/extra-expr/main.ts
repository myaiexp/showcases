// String expressions in place of callbacks: '{a.value > 2e7 ? …}' in encode, style and labels
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('population2015.csv'); // name (age band), value (people)

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    // Every '{…}' string is an @antv/expr expression evaluated per datum: a is the datum,
    // b its index and c the whole data array. Being plain strings, they survive JSON.stringify.
    const spec = {
      type: 'interval',
      data,
      encode: {
        x: 'name',
        y: 'value',
        color: '{a.value > 20000000 ? "over 20M" : a.value > 15000000 ? "15–20M" : "under 15M"}',
        enterDelay: '{b * 80}',
      },
      scale: { color: { domain: ['over 20M', '15–20M', 'under 15M'], range: ['#f4bb51', '#4ea1ff', '#52525b'] } },
      style: { stroke: '{a.value > 20000000 ? "#fff" : null}', lineWidth: 1.5 },
      axis: { x: { title: 'age' }, y: { title: false, labelFormatter: '~s' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      labels: [
        {
          text: '{b % 2 === 0 ? (a.value / 1e6).toFixed(1) + "M" : ""}',
          position: 'top',
          fill: '#e4e4e7',
          fontSize: stage.preview ? 7 : 10,
        },
      ],
      animate: { enter: { type: 'growInY', duration: 500 } },
    };
    chart.options(JSON.parse(JSON.stringify(spec)));
    await chart.render();
  });

export default mount;
