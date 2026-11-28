// Brush a region to highlight points: brushHighlight draws a movable, resizable mask
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { readout, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('penguins.csv')).filter((d) => d.culmen_length_mm !== null);
    const log = stage.preview ? null : readout(el);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (reverse: boolean) => {
      chart.options({
        type: 'point',
        data,
        encode: { x: 'culmen_length_mm', y: 'body_mass_g', color: 'species', shape: 'point' },
        axis: { x: { title: 'culmen length (mm)' }, y: { title: 'body mass (g)' } },
        legend: stage.preview ? false : { color: { position: 'top' } },
        state: { inactive: { fill: '#555', opacity: 0.4 } },
        // reverse highlights what lies outside the mask instead of inside it.
        interaction: { brushHighlight: { reverse, maskFill: '#fff', maskFillOpacity: 0.12, maskStroke: '#fff' } },
      });
      return chart.render();
    };
    await draw(false);

    chart.on('brush:highlight', (e: any) => {
      const [[x0, x1] = [], [y0, y1] = []] = e.data.selection;
      if (log) log.textContent = `selection  x ${x0?.toFixed(1)}–${x1?.toFixed(1)} mm   y ${y0?.toFixed(0)}–${y1?.toFixed(0)} g`;
    });
    if (stage.bar) toggle(stage.bar, 'reverse', false, (v) => draw(v));
    if (stage.preview) {
      // Cards slide a brush across the plot by emitting selections in data coordinates.
      stage.every(120, (i) => {
        const x = 34 + 14 * (0.5 + 0.5 * Math.sin(i / 12));
        chart.emit('brush:highlight', { data: { selection: [[x, x + 6], [3200, 5200]] } });
      });
    }
  });

export default mount;
