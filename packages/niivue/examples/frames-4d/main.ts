// Frames of a 4D Series: setFrame4D picks the volume shown, frameChange reports it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { BLOCKS, fmriRun } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a frame, or press Play.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...(await fmriRun()), colormap: 'gray' }]);
  // The crosshair goes to the visual cortex, where the response is.
  nv.scene.crosshairPos = nv.mm2frac([13, -90, 3]);
  nv.drawScene();

  const vol = nv.volumes[0]!;
  nv.addEventListener('frameChange', (e) => stage.say(`Frame ${e.detail.index + 1} of ${vol.nFrame4D}: the stimulus is ${BLOCKS[e.detail.index] ? 'on' : 'off'}.`), { signal: stage.signal });

  const frame = stage.slider('Frame', { min: 0, max: (vol.nFrame4D ?? 1) - 1, step: 1, value: 0, onInput: (n) => nv.setFrame4D(vol.id, n) });
  let playing = false;
  stage.button('Play / pause', { onClick: () => (playing = !playing) });

  // Playing steps the frame on a timer; the cards always play.
  stage.every(stage.preview ? 150 : 200, () => {
    if (!playing && !stage.preview) return;
    const next = (nv.getFrame4D(vol.id) + 1) % (vol.nFrame4D ?? 1);
    nv.setFrame4D(vol.id, next);
    frame?.set(next);
  });

  stage.say('Press play: the response in the visual cortex follows the on/off blocks.');
  return stage.dispose;
};

export default mount;
