// menu({ options }) with labelled objects, and with a format function
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Size is a Param, species is a Selection' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const radius = vg.Param.value(4);
  const species = vg.Selection.single();
  const sizeMenu = vg.menu({
    label: 'Dot size',
    as: radius,
    value: 4,
    options: [
      { value: 2, label: 'Small' },
      { value: 4, label: 'Medium' },
      { value: 7, label: 'Large' },
    ],
  });
  const speciesMenu = vg.menu({
    label: 'Species',
    field: 'species',
    as: species,
    options: ['Adelie', 'Chinstrap', 'Gentoo'],
    format: (s: string) => s.toUpperCase(),
  });
  const plot = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: species }), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: radius, fillOpacity: 0.8 }),
    vg.xDomain([170, 235]),
    vg.yDomain([2500, 6500]),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(vg.hconcat(sizeMenu, speciesMenu), plot));

  if (stage.preview) {
    let i = 0;
    stage.every(1000, () => {
      i += 1;
      stage.ghost.pick(sizeMenu, i % 3);
      stage.ghost.pick(speciesMenu, i % 4 === 0 ? 'ADELIE' : i % 4 === 1 ? 'GENTOO' : 'CHINSTRAP');
    });
  }
  return stage.dispose;
};

export default mount;
