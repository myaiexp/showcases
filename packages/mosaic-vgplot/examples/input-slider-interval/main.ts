// slider({ from, column, select: 'interval' }) keeps rows up to the slider value
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Drag: body_mass <= value' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const upTo = vg.Selection.single();
  const slider = vg.slider({ label: 'Body mass up to', from: 'penguins', column: 'body_mass', as: upTo, select: 'interval', width: 260 });
  const plot = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: upTo }), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 3 }),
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
    stage.every(300, () => stage.ghost.pick(slider, Math.round(2700 + 1800 * (1 + Math.sin((t += 0.3))))));
  }
  return stage.dispose;
};

export default mount;
