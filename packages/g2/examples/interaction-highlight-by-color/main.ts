// Highlight a whole series by colour: elementHighlightByColor on stacked bars
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA', 'NC', 'MI'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('stateages.csv')).filter((d) => states.includes(d.state)); // state, age, population
    const ages = [...new Set(data.map((d) => d.age as string))];

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (link: boolean) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'state', y: 'population', color: 'age' },
        transform: [{ type: 'stackY' }, { type: 'sortX', by: 'y', reverse: true }],
        axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
        legend: stage.preview ? false : undefined,
        state: { inactive: { opacity: 0.25 } },
        // Hovering one segment lights up every segment of the same colour; link joins them.
        interaction: { elementHighlightByColor: { link, background: true } },
      });
      return chart.render();
    };
    await draw(true);

    if (stage.bar) toggle(stage.bar, 'link', true, (v) => draw(v));
    if (stage.preview) {
      stage.every(1000, (i) => chart.emit('element:highlight', { data: { data: { age: ages[i % ages.length] } } }));
    }
  });

export default mount;
