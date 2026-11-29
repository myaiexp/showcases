// A menu moves the facet axes to the other side of the plot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the facet axes' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const side = vg.Param.value('top');
  const fyside = vg.Param.value('right');
  side.addEventListener('value', (v: string) => fyside.update(v === 'top' ? 'right' : 'left'));
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fx: 'island', fy: 'sex', fill: 'island', r: 2.5 }),
    vg.fxAxis(side),
    vg.fyAxis(fyside),
    vg.fxLabel('island'),
    vg.fyLabel('sex'),
    vg.margin(44),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(
    stage.preview ? plot : vg.vconcat(vg.menu({ label: 'fx axis', as: side, options: ['top', 'bottom'] }), plot),
  );

  if (stage.preview) {
    stage.every(1500, () => side.update(side.value === 'top' ? 'bottom' : 'top'));
  }
  return stage.dispose;
};

export default mount;
