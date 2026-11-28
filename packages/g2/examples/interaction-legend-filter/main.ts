// Filter series from the legend: legendFilter hides a category when its item is clicked
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { readout } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('penguins.csv');
    const species = ['Adelie', 'Chinstrap', 'Gentoo'];
    const log = stage.preview ? null : readout(el);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'point',
      data: data.filter((d) => d.culmen_length_mm !== null),
      encode: { x: 'culmen_length_mm', y: 'flipper_length_mm', color: 'species', shape: 'point' },
      axis: { x: { title: 'culmen length (mm)' }, y: { title: 'flipper length (mm)' } },
      legend: { color: { position: 'top' } },
      // legendFilter is on by default for a categorical legend; it is spelled out here.
      interaction: { legendFilter: true },
    });
    await chart.render();

    chart.on('legend:filter', (e: any) => {
      if (log) log.textContent = `showing: ${e.data.values.join(', ')}`;
    });
    if (stage.preview) {
      const steps = [['Adelie', 'Gentoo'], ['Gentoo'], ['Chinstrap'], species];
      stage.every(1300, (i) =>
        chart.emit('legend:filter', { data: { channel: 'color', values: steps[i % steps.length] } }),
      );
    }
  });

export default mount;
