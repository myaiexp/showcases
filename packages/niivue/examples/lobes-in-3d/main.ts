// Lobes in 3D: a labelled lobe atlas over the MNI152 brain, cut open to show the deep grey matter
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { LOBES, lobeAtlas } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; click a slice to read the region name.' });
  const nv = stage.own(new Niivue({ ...stage.options, clipPlaneColor: [0, 0, 0, 0] }));
  await nv.attachToCanvas(stage.canvas);

  const atlas = await lobeAtlas();
  await nv.loadVolumes([{ url: MNI152 }, { ...atlas, opacity: 0.55 }]);

  // A label colormap gives each integer value its own colour and name.
  nv.volumes[1]!.setColormapLabel({
    R: [0, 230, 230, 70, 70, 250, 250, 60, 60, 160, 160, 240, 240],
    G: [0, 90, 120, 160, 190, 200, 220, 120, 150, 90, 110, 240, 240],
    B: [0, 60, 80, 230, 250, 70, 90, 220, 240, 200, 220, 120, 140],
    A: [0, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255],
    I: LOBES.map((_, i) => i),
    labels: [...LOBES],
  });
  nv.updateGLVolume();

  nv.setSliceType(stage.preview ? SLICE_TYPE.RENDER : SLICE_TYPE.MULTIPLANAR);
  // Cut away the front-left quarter so the deep grey matter shows.
  nv.setClipPlane([0.05, 180, 30]);
  nv.setRenderAzimuthElevation(200, 20);
  stage.spin(nv);
  nv.addEventListener('locationChange', (e) => stage.say(String((e.detail as { string?: string }).string ?? '')), {
    signal: stage.signal,
  });

  stage.say('Twelve regions: frontal, parietal, temporal and occipital lobes, cerebellum and deep grey, per side.');
  return stage.dispose;
};

export default mount;
