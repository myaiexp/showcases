// Colormap Type: colormapType chooses how values below cal_min are treated
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch how voxels under the threshold are drawn.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.scene.crosshairPos = nv.mm2frac([-12, -92, 2]);
  nv.drawScene();

  const types = [
    { value: 0, label: '0: colorbar restricted to the range' },
    { value: 1, label: '1: from zero, subthreshold transparent' },
    { value: 2, label: '2: from zero, subthreshold translucent' },
  ];
  const apply = (type: number): void => {
    nv.volumes[1]!.colormapType = type;
    nv.updateGLVolume();
    stage.say(`colormapType = ${type}`);
  };
  stage.select('colormapType', { options: types, value: 0, onChange: apply });
  stage.every(1600, (i) => {
    if (stage.preview) apply(i % 3);
  });

  return stage.dispose;
};

export default mount;
