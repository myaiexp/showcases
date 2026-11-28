// The same density with width controlling how smooth each curve is and size how many points it is sampled at
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const species = (await json<any[]>('species.json')).filter((d) => d.x === 'PetalLength' || d.x === 'SepalLength');
      const draw = (width: number, size: number) => {
        chart.options({
          type: 'density',
          data: { type: 'inline', value: species, transform: [{ type: 'kde', field: 'y', groupBy: ['x', 'species'], size, width }] },
          encode: { x: 'x', y: 'y', color: 'species', size: 'size' },
          tooltip: false,
        });
        return chart.render();
      };
      let width = stage.preview ? 1 : 2;
      let size = 20;
      if (stage.bar) {
        slider(stage.bar, 'width', [0.5, 6, 0.5], width, (v) => void draw((width = v), size));
        slider(stage.bar, 'size', [4, 60, 2], size, (v) => void draw(width, (size = v)));
      }
      await draw(width, size);
      if (stage.preview) stage.every(900, (i) => draw(0.5 + (i % 6) * 0.8, 20));
    },
  );

export default mount;
