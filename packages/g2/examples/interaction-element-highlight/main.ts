// Highlight one bar, dim the rest: elementHighlight with a background band behind the bar
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('alphabet.csv'); // letter, frequency

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (background: boolean) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'letter', y: 'frequency' },
        transform: [{ type: 'sortX', by: 'y', reverse: true }],
        axis: { y: { labelFormatter: '.0%', title: false }, x: { title: false } },
        // The highlighted bar takes the active state, every other bar the inactive one.
        state: { active: { fill: '#f4bb51' }, inactive: { opacity: 0.35 } },
        interaction: { elementHighlight: { background } },
      });
      return chart.render();
    };
    await draw(true);

    if (stage.bar) toggle(stage.bar, 'background', true, (v) => draw(v));
    if (stage.preview) {
      // A card has no pointer, so it asks the chart to highlight bars in turn.
      const letters = ['E', 'T', 'A', 'O', 'I', 'N'];
      stage.every(900, (i) => chart.emit('element:highlight', { data: { data: { letter: letters[i % letters.length] } } }));
    }
  });

export default mount;
