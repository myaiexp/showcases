// Label text, anchor and offset on the axes, driven by a menu and a slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Anchor and offset the x label' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const anchor = vg.Param.value('right');
  const offset = vg.Param.value(36);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 3 }),
    vg.xLabel('Flipper length (mm) →'),
    vg.yLabel('↑ Body mass (g)'),
    vg.xLabelAnchor(anchor),
    vg.xLabelOffset(offset),
    vg.marginBottom(60),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(
          vg.hconcat(
            vg.menu({ label: 'anchor', as: anchor, options: ['left', 'center', 'right'] }),
            vg.slider({ label: 'offset', as: offset, min: 16, max: 56, step: 1 }),
          ),
          plot,
        ),
  );

  if (stage.preview) {
    const order = ['left', 'center', 'right'];
    let i = 0;
    stage.every(1100, () => {
      anchor.update(order[++i % 3]);
      offset.update(i % 2 ? 24 : 40);
    });
  }
  return stage.dispose;
};

export default mount;
