// A custom theme registered by name: built from ClassicDark, then used as theme: { type }
import { Chart, ClassicDark, register } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

// register() is page-wide; the prefixed name keeps it from replacing anyone else's theme.
register('theme.showcaseSunset', (options?: any) => ({
  ...ClassicDark(),
  color: '#ff7a59',
  category10: ['#ff7a59', '#ffb259', '#ffd659', '#c46bff', '#6b8bff', '#59d4ff', '#59ffb2', '#ff5980', '#e6e659', '#9d59ff'],
  category20: ['#ff7a59', '#ffb259', '#ffd659', '#c46bff', '#6b8bff', '#59d4ff', '#59ffb2', '#ff5980', '#e6e659', '#9d59ff'],
  view: { viewFill: '#1d1424', plotFill: '#261a2f' },
  ...options,
}));

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('penguins.csv')).filter((d) => d.body_mass_g !== null);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'showcaseSunset' }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'flipper_length_mm', y: 'body_mass_g', color: 'island', shape: 'point', size: 'culmen_depth_mm' },
      scale: { size: { range: [2, 7] } },
      style: { fillOpacity: 0.8 },
      axis: { x: { title: 'flipper length (mm)' }, y: { title: 'body mass (g)' } },
      legend: stage.preview ? false : { color: { position: 'top' }, size: false },
    });
    await chart.render();
  });

export default mount;
