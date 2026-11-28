// Override part of a theme: a new category10 palette and default colour on classicDark
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const palettes = {
  neon: ['#ff2e88', '#00f0ff', '#f9f871', '#7cff6b', '#b388ff', '#ff9e40', '#40c4ff', '#ff5252', '#69f0ae', '#ffd740'],
  ember: ['#ffba08', '#faa307', '#f48c06', '#e85d04', '#dc2f02', '#d00000', '#9d0208', '#6a040f', '#ff7b00', '#ffd000'],
  ocean: ['#03045e', '#0077b6', '#00b4d8', '#90e0ef', '#caf0f8', '#48cae4', '#023e8a', '#0096c7', '#ade8f4', '#00a6fb'],
};
type Name = keyof typeof palettes;

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('unemployment-by-industry.csv');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (name: Name) => {
      chart.options({
        type: 'area',
        // Only the keys given are replaced; the rest of classicDark stays as it was.
        theme: { type: 'classicDark', category10: palettes[name], category20: palettes[name] },
        data,
        encode: { x: 'date', y: 'unemployed', color: 'industry', shape: 'smooth' },
        transform: [{ type: 'stackY' }, { type: 'symmetryY' }],
        axis: { y: false, x: { title: false } },
        legend: stage.preview ? false : { color: { position: 'right', maxRows: 14 } },
      });
      return chart.render();
    };
    await draw('neon');

    const names = Object.keys(palettes) as Name[];
    if (stage.bar) select(stage.bar, 'category10', names, 'neon', (v) => draw(v));
    if (stage.preview) stage.every(2200, (i) => draw(names[i % names.length]!));
  });

export default mount;
