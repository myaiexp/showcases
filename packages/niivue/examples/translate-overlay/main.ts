// Translate an Overlay: applyVolumeTransform shifts one volume against another
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the overlay; the brain stays put.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7, opacity: 0.8 },
  ]);
  nv.scene.crosshairPos = nv.mm2frac([-38, -22, 58]);
  nv.drawScene();

  const shift = [0, 0, 0];
  const apply = (): void => {
    // applyVolumeTransform multiplies the current affine, so start from the original each time.
    nv.resetVolumeAffine(1);
    nv.applyVolumeTransform(1, { translation: [shift[0]!, shift[1]!, shift[2]!], rotation: [0, 0, 0], scale: [1, 1, 1] });
    stage.say(`translation: [${shift.map((v) => v.toFixed(0)).join(', ')}] mm`);
  };
  (['X', 'Y', 'Z'] as const).forEach((axis, i) =>
    stage.slider(`${axis} (mm)`, { min: -30, max: 30, step: 1, value: 0, onInput: (v) => { shift[i] = v; apply(); } }),
  );

  stage.every(1500, (i) => {
    if (!stage.preview) return;
    shift[0] = 20 * Math.sin(i * 0.9);
    shift[1] = 15 * Math.cos(i * 0.9);
    apply();
  });

  return stage.dispose;
};

export default mount;
