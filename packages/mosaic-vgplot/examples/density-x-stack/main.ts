// densityX grouped by species, with stack and normalize as menu Params
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle stack and normalize' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const stack = vg.Param.value(false);
  const normalize = vg.Param.value(false);
  const plot = vg.plot(
    vg.densityX(vg.from('penguins'), { x: 'flipper_length', fill: 'species', fillOpacity: 0.5, stack, normalize, bandwidth: 10 }),
    vg.xDomain([165, 240]),
    vg.colorDomain(['Adelie', 'Chinstrap', 'Gentoo']),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  const onoff = (l: string): { label: string; value: boolean }[] => [
    { label: `${l}: off`, value: false },
    { label: `${l}: on`, value: true },
  ];
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(vg.hconcat(vg.menu({ label: 'stack', as: stack, options: onoff('stack') }), vg.menu({ label: 'normalize', as: normalize, options: onoff('normalize') })), plot),
  );

  if (stage.preview) {
    let i = 0;
    stage.every(1500, () => {
      i++;
      stack.update(i % 4 === 1 || i % 4 === 2);
      normalize.update(i % 4 >= 2);
    });
  }
  return stage.dispose;
};

export default mount;
