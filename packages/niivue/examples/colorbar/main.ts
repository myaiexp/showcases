// Colorbar: opts.isColorbar shows colorbars, volume.colorbarVisible picks which volumes get one
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the colorbar and the brain image bar on and off.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const scan = stage.preview ? await mniLowRes() : { url: MNI152 };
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
    { ...scan, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);

  const setBars = (all: boolean, brain: boolean): void => {
    nv.opts.isColorbar = all;
    nv.volumes[0]!.colorbarVisible = brain;
    // Per-volume properties need updateGLVolume to take effect.
    nv.updateGLVolume();
    stage.say(`isColorbar = ${all}, brain colorbarVisible = ${brain}`);
  };
  let all = true;
  let brain = true;
  stage.toggle('Colorbar', { checked: true, onChange: (v) => setBars((all = v), brain) });
  stage.toggle('Brain bar', { checked: true, onChange: (v) => setBars(all, (brain = v)) });

  const steps: [boolean, boolean][] = [
    [true, true],
    [true, false],
    [false, false],
  ];
  stage.every(1500, (i) => {
    if (stage.preview) setBars(...steps[i % steps.length]!);
  });
  nv.moveCrosshairInVox(-30, -14, 20);

  return stage.dispose;
};

export default mount;
