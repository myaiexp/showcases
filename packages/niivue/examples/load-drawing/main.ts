// Load a Drawing: loadDrawing shows an existing mask image as the drawing layer
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the threshold: each value builds a new mask and loads it.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // A mask must share the scan's grid. Cloning the scan guarantees it, then the voxels become 0 or 1.
  const loadMask = (threshold: number): void => {
    const mask = nv.cloneVolume(0);
    const scan = nv.volumes[0]!.img!;
    const bits = new Uint8Array(scan.length);
    for (let i = 0; i < scan.length; i++) bits[i] = scan[i]! > threshold ? 1 : 0;
    mask.img = bits;
    const ok = nv.loadDrawing(mask);
    stage.say(ok ? `Loaded a mask of voxels brighter than ${threshold}.` : 'The mask does not match the scan.');
  };
  stage.slider('Threshold', { min: 40, max: 250, step: 10, value: 150, onInput: loadMask });
  nv.setDrawOpacity(0.6);
  loadMask(150);

  if (stage.preview) stage.every(2500, (i) => loadMask(90 + (i % 5) * 35));
  return stage.dispose;
};

export default mount;
