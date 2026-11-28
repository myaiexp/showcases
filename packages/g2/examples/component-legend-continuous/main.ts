// A continuous legend: ribbon or blocks, for colour or size
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

// The four continuous legend styles come from combining `type` and `block`.
const styles = {
  'color ribbon': { type: 'color', block: false },
  'color blocks': { type: 'color', block: true },
  'size ribbon': { type: 'size', block: false },
  'size blocks': { type: 'size', block: true },
} as const;
type Style = keyof typeof styles;

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('seattle-weather.csv')).filter((d) => d.date.getUTCFullYear() === 2015);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (style: Style) => {
      const { type, block } = styles[style];
      chart.options({
        type: 'point',
        data,
        encode: { x: 'date', y: 'temp_max', color: 'temp_max', size: 'precipitation', shape: 'point' },
        scale: {
          color: { type: block ? 'quantize' : 'sequential', palette: 'turbo', ...(block ? { range: undefined } : {}) },
          size: { range: [2, 12] },
        },
        axis: { x: { title: false }, y: { title: 'high (°C)' } },
        legend: {
          color: type === 'color' ? { position: 'top', block, length: stage.preview ? 180 : 320, title: 'high (°C)', titleFill: '#d4d4d8' } : false,
          size: type === 'size' ? { position: 'top', block, length: stage.preview ? 180 : 320, title: 'rain (mm)', titleFill: '#d4d4d8' } : false,
        },
      });
      return chart.render();
    };
    await draw('color ribbon');

    const names = Object.keys(styles) as Style[];
    if (stage.bar) select(stage.bar, 'legend', names, 'color ribbon', (v) => draw(v));
    if (stage.preview) stage.every(2000, (i) => draw(names[i % names.length]!));
  });

export default mount;
