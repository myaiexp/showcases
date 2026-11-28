// Click bars to select them: elementSelect with selected and unselected states
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { readout, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('alphabet.csv');
    const log = stage.preview ? null : readout(el);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (single: boolean) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'letter', y: 'frequency' },
        transform: [{ type: 'sortX', by: 'y', reverse: true }],
        axis: { y: { labelFormatter: '.0%', title: false }, x: { title: false } },
        state: { selected: { fill: '#f4bb51' }, unselected: { opacity: 0.4 } },
        // single: true keeps one bar selected at a time; otherwise clicks add to the selection.
        interaction: { elementSelect: { single } },
      });
      return chart.render();
    };
    await draw(false);

    chart.on('element:select', (e: any) => {
      if (log) log.textContent = `selected: ${e.data.data.map((d: any) => d.letter).join(', ')}`;
    });
    chart.on('element:unselect', () => {
      if (log) log.textContent = 'selection cleared';
    });
    if (stage.bar) toggle(stage.bar, 'single', false, (v) => draw(v));
    if (stage.preview) {
      const picks = [['E'], ['E', 'T'], ['E', 'T', 'A'], []];
      stage.every(1100, (i) => {
        const letters = picks[i % picks.length] ?? [];
        if (letters.length === 0) chart.emit('element:unselect', {});
        else chart.emit('element:select', { data: { data: letters.map((letter) => ({ letter })) } });
      });
    }
  });

export default mount;
