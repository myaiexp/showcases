// Game genres coloured by an ordinal color scale
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const sold = [
        { genre: 'Sports', sold: 275 },
        { genre: 'Strategy', sold: 115 },
        { genre: 'Action', sold: 120 },
        { genre: 'Shooter', sold: 350 },
        { genre: 'Other', sold: 150 },
      ];
      const palettes = {
        default: undefined,
        warm: ['#ff6b6b', '#ffa94d', '#ffd43b', '#f06595', '#ae3ec9'],
        cool: ['#4dabf7', '#38d9a9', '#69db7c', '#748ffc', '#66d9e8'],
      };
      const draw = (name: keyof typeof palettes) => {
        chart.options({
          type: 'interval',
          data: sold,
          encode: { x: 'genre', y: 'sold', color: 'genre' },
          scale: {
            color: {
              type: 'ordinal',
              domain: ['Sports', 'Strategy', 'Action', 'Shooter', 'Other'],
              ...(palettes[name] ? { range: palettes[name] } : {}),
            },
          },
        });
        return chart.render();
      };
      const names = Object.keys(palettes) as (keyof typeof palettes)[];
      if (stage.bar) select(stage.bar, 'range', names, 'warm', (v) => void draw(v));
      await draw('warm');
      if (stage.preview) stage.every(1500, (i) => draw(names[i % names.length]!));
    },
  );

export default mount;
