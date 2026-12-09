// Volume Render Shaders: setVolumeRenderIllumination switches between built-in render shaders
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each choice compiles a different fragment shader for the render.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(50, 15);

  const modes = [
    { value: 'plain', label: 'Ray casting (0)', amount: 0 },
    { value: 'lit', label: 'Matcap lighting (0.7)', amount: 0.7 },
    { value: 'gradient', label: 'Gradient values (NaN)', amount: Number.NaN },
    { value: 'slices', label: 'Slice shader (-1)', amount: -1 },
  ];
  const apply = (name: string): void => {
    const mode = modes.find((m) => m.value === name)!;
    void nv.setVolumeRenderIllumination(mode.amount);
    stage.say(`setVolumeRenderIllumination(${mode.amount})`);
  };
  stage.select('Shader', { options: modes, value: 'plain', onChange: apply });
  stage.spin(nv);
  stage.every(2000, (i) => {
    if (stage.preview) apply(modes[i % modes.length]!.value);
  });

  return stage.dispose;
};

export default mount;
