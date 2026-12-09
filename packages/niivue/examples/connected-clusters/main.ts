// Connected Clusters: createConnectedLabelImage numbers each separate blob of a binary image
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { DT, MNI2MM, niftiBytes, once } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap, tissueClasses } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each activation blob gets its own colour; the connectivity changes which voxels merge.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  // 2 mm images keep this example light: four are on screen at once.
  await nv.loadVolumes([{ ...(await tissueClasses()), colormap: 'gray' }, { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7, opacity: 0 }]);

  // A binary image: 1 wherever the t-map (volume 1) is above 3, written as a NIfTI file and loaded as volume 2.
  const tmap = nv.volumes[1]!.img as Float32Array;
  const file = await once('blobs.nii', () => niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.UINT8, Uint8Array.from(tmap, (v) => (v > 3 ? 1 : 0))));
  const [binary] = await nv.addVolumesFromUrl([{ ...file, opacity: 0 }]);

  let clusters: Awaited<ReturnType<typeof nv.createConnectedLabelImage>> | null = null;
  const label = async (conn: number): Promise<void> => {
    if (clusters) nv.removeVolume(clusters);
    // A new image where each connected blob has a number 1..n, coloured with the random colormap.
    clusters = await nv.createConnectedLabelImage(binary!.id, conn, true, false);
    clusters.opacity = 0.8;
    nv.addVolume(clusters);
    stage.say(`${conn}-connectivity: clusters are coloured separately.`);
  };
  stage.select('Connectivity', { options: [6, 18, 26].map((c) => ({ value: c, label: `${c} neighbours` })), value: 26, onChange: (c) => void label(c) });
  await label(26);

  if (stage.preview) {
    // Slices through the blobs: motor, Broca, auditory, visual.
    const zs = [58, 24, 7, 3];
    stage.every(1500, (i) => {
      nv.scene.crosshairPos = nv.mm2frac([0, -20, zs[i % zs.length]!]);
      nv.drawScene();
    });
    nv.scene.crosshairPos = nv.mm2frac([0, -20, 58]);
    nv.drawScene();
  }
  return stage.dispose;
};

export default mount;
