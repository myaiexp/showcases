// Sliders that filter both axes: slider components wired to the sliderFilter interaction
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { readout } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('aapl.csv');
    const log = stage.preview ? null : readout(el);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'line',
      data,
      encode: { x: 'date', y: 'close' },
      axis: { y: { title: false }, x: { title: false } },
      // `values` is each slider's starting window, as fractions of the full range.
      slider: { x: { values: [0.55, 1] }, y: stage.preview ? false : { values: [0, 1] } },
      interaction: { sliderFilter: true },
    });
    await chart.render();

    chart.on('sliderX:filter', (e: any) => {
      const [[from, to] = []] = e.data.selection;
      if (log && from) log.textContent = `x window: ${from.toISOString().slice(0, 10)} → ${to.toISOString().slice(0, 10)}`;
    });
    if (stage.preview) {
      // The card slides a one-year window along the dates.
      const start = Date.UTC(2007, 4, 1);
      const year = 365 * 864e5;
      // Each step re-renders the chart with the filtered data, so steps are a third of a second apart.
      stage.every(350, (i) => {
        const from = start + ((i * 30 * 864e5) % (4 * year));
        chart.emit('sliderX:filter', { data: { selection: [[new Date(from), new Date(from + year)], undefined] } });
      });
    }
  });

export default mount;
