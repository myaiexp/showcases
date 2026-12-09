// Colormap Alpha Haze: the darkest node's alpha decides whether air is clear or hazy in a render
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate. Toggle the haze around the brain.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(60, 15);

  // The same black, red, blue nodes; only the first node's alpha differs.
  const make = (name: string, airAlpha: number): void =>
    nv.addColormap(name, { R: [0, 255, 128], G: [0, 0, 128], B: [0, 0, 255], A: [airAlpha, 64, 64], I: [0, 85, 255] });
  make('nvg-clear-air', 0);
  make('nvg-hazy-air', 6);

  const show = (hazy: boolean): void => {
    nv.setColormap(nv.volumes[0]!.id, hazy ? 'nvg-hazy-air' : 'nvg-clear-air');
    stage.say(hazy ? 'Air alpha 6: the brain sits in haze.' : 'Air alpha 0: air is transparent.');
  };
  show(true);
  stage.toggle('Haze around the brain', { checked: true, onChange: show });
  stage.spin(nv);
  stage.every(2500, (i) => {
    if (stage.preview) show(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;
