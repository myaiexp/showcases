// A menu Param picks the colorScheme of a continuous color scale
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a color scheme' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const schemes = ['viridis', 'turbo', 'plasma', 'blues', 'rdylbu', 'cividis'];
  const scheme = vg.Param.value('viridis');
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'bill_length', fill: 'body_mass', r: 4 }),
    vg.colorScheme(scheme),
    vg.name('main'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'scheme', as: scheme, options: schemes }), plot, vg.colorLegend({ for: 'main', label: 'body mass (g)' })));

  if (stage.preview) {
    let i = 0;
    stage.every(1100, () => scheme.update(schemes[++i % schemes.length]));
  }
  return stage.dispose;
};

export default mount;
