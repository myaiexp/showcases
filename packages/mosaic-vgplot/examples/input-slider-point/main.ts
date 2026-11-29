// slider({ select: 'point' }): the penguins whose flipper_length equals the slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Slide through flipper lengths' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const exact = vg.Selection.single();
  const slider = vg.slider({ label: 'Flipper length', from: 'penguins', column: 'flipper_length', step: 1, as: exact, select: 'point', width: 260 });
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 3.5 }),
    vg.highlight({ by: exact }),
    vg.xDomain([170, 235]),
    vg.yDomain([2500, 6500]),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(slider, plot));

  if (stage.preview) {
    let t = 0;
    await stage.wait(900);
    stage.every(350, () => stage.ghost.pick(slider, Math.round(190 + 15 * Math.sin((t += 0.4)))));
  }
  return stage.dispose;
};

export default mount;
