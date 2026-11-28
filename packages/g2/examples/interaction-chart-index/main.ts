// Index every series to the hovered date: chartIndex rescales lines to their value at the rule
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('indices.csv'); // Symbol, Date, Close

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'line',
      data,
      encode: { x: 'Date', y: 'Close', color: 'Symbol', key: 'Symbol' },
      scale: { y: { type: 'log' } },
      axis: { y: { title: '↑ change in price (%)', labelAutoRotate: false }, x: { title: false } },
      legend: false,
      labels: [{ text: 'Symbol', selector: 'last', style: { fontSize: 10, fill: '#ddd' } }],
      // Under the pointer every line is divided by its own value at that date, so they all cross there.
      interaction: {
        tooltip: false,
        chartIndex: { ruleStroke: '#f4bb51', ruleLineWidth: 1.5, labelFill: '#f4bb51', labelFormatter: (d: Date) => d.toISOString().slice(0, 10) },
      },
    });
    await chart.render();

    if (stage.preview) {
      const pointer = ghost(stage);
      pointer.move(0.15, 0.5);
      const sweep = (): Promise<void> => pointer.glide([[0.85, 0.5], [0.15, 0.5]], 7000);
      void sweep();
      stage.every(7100, sweep);
    }
  });

export default mount;
