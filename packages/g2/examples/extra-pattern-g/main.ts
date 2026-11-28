// Hatched fills drawn with the G API: a rect and a path from the canvas document as a pattern
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const colors: Record<string, string> = { Adelie: '#4ea1ff', Chinstrap: '#f4bb51', Gentoo: '#ff7aa8' };

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('penguins.csv')).filter((d) => d.body_mass_g !== null);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    // A fill function returns { image, repetition }: here the image is a small G scene, a tile
    // with diagonal lines, built with the chart canvas's own document.
    const hatch = (color: string) => {
      const { document } = chart.getContext().canvas!;
      const size = 8;
      const tile = document.createElement('rect', { style: { width: size, height: size, fill: '#18181b' } });
      const line = document.createElement('path', {
        style: {
          d: `M 0 ${-size} L ${size * 2} ${size} M ${-size} ${-size} L ${size} ${size} M ${-size} 0 L ${size} ${size * 2}`,
          stroke: color,
          lineWidth: 2,
        },
      });
      tile.appendChild(line);
      return { image: tile, repetition: 'repeat' };
    };

    chart.options({
      type: 'interval',
      data,
      encode: { x: 'island', y: 'body_mass_g', color: 'species' },
      transform: [{ type: 'groupX', y: 'mean' }, { type: 'dodgeX' }],
      scale: { color: { domain: Object.keys(colors), range: Object.values(colors) } },
      style: { fill: (d: any) => hatch(colors[d.species] ?? '#fff'), stroke: (d: any) => colors[d.species], lineWidth: 1.5 },
      axis: { x: { title: false }, y: { title: 'mean mass (g)' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
    });
    await chart.render();
  });

export default mount;
