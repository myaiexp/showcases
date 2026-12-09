// Modulate One Image by Another: setModulationImage weights V1 colours by FA
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dtiMaps } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Toggle modulation, and raise the FA threshold.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  const { fa, v1 } = await dtiMaps();
  await nv.loadVolumes([{ ...fa }, { ...v1 }]);
  nv.setSliceType(SLICE_TYPE.AXIAL);
  nv.scene.crosshairPos = nv.mm2frac([0, -10, 18]);

  // The generated V1 file has no vector intent code, so convert it to direction colours by hand.
  nv.volumes[1]!.loadImgV1();
  const [anisotropy, direction] = [nv.volumes[0]!, nv.volumes[1]!];

  const apply = (modulate: boolean, faMin: number): void => {
    // Weight the direction image by FA, or pass '' to clear it.
    nv.setModulationImage(direction.id, modulate ? anisotropy.id : '');
    anisotropy.cal_min = faMin;
    nv.updateGLVolume();
    stage.say(modulate ? `V1 modulated by FA (FA cal_min ${faMin.toFixed(2)})` : 'V1 alone');
  };
  let modulate = true;
  let faMin = 0.2;
  stage.toggle('Modulate by FA', { checked: true, onChange: (v) => apply((modulate = v), faMin) });
  stage.slider('FA cal_min', { min: 0, max: 0.7, step: 0.05, value: faMin, onInput: (v) => apply(modulate, (faMin = v)) });
  apply(modulate, faMin);
  stage.every(1500, (i) => {
    if (stage.preview) apply(i % 2 === 0, 0.2);
  });

  return stage.dispose;
};

export default mount;
