// Tissue Classes: an indexed label colormap for a four-class segmentation
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { tissueClasses } from '../../shared/volumes.ts';

// locationChange carries more than its typings say: the status line and one entry per volume.
type Location = { string: string; values: { value: number }[] };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to read the class under the crosshair.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }, { ...(await tissueClasses()), opacity: 0.7 }]);

  // I lists the voxel value of each entry, so the values could be sparse (0, 1, 2, 5 ...).
  nv.volumes[1]!.setColormapLabel({
    R: [0, 0, 120, 175],
    G: [0, 90, 60, 185],
    B: [0, 120, 60, 175],
    A: [0, 255, 255, 255],
    I: [0, 1, 2, 3],
    labels: ['air', 'CSF', 'gray', 'white'],
  });
  nv.updateGLVolume();
  nv.addEventListener('locationChange', (e) => stage.say((e.detail as Location).string), { signal: stage.signal });

  if (stage.preview) {
    stage.every(120, (i) => {
      nv.scene.crosshairPos = nv.mm2frac([0, 0, -20 + (i % 70)]);
      nv.drawScene();
    });
  }
  stage.say('Four tissue classes, each with a colour and a name.');
  return stage.dispose;
};

export default mount;
