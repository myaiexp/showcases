// A Blank Image From a Reference: NVImage.zerosLike makes an empty image on a reference's grid
import { NVImage, Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI2MM, voxToMM } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap, tissueClasses } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the radius: a new sphere image is made and shown.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  // The t-map is only the reference grid (91 x 109 x 91 voxels of 2 mm); it is not shown.
  await nv.loadVolumes([{ ...(await tissueClasses()), colormap: 'gray' }, { ...(await statMap()), opacity: 0 }]);
  const reference = nv.volumes[1]!;

  let sphere: NVImage | null = null;
  const make = (radiusMM: number): void => {
    if (sphere) nv.removeVolume(sphere);
    // Same grid and header as the reference, every voxel 0, stored as bytes.
    sphere = NVImage.zerosLike(reference, 'uint8');
    const [nx, ny] = [MNI2MM.dims[0]!, MNI2MM.dims[1]!];
    for (let i = 0; i < sphere.img!.length; i++) {
      const [x, y, z] = voxToMM(MNI2MM.affine, i % nx, Math.floor(i / nx) % ny, Math.floor(i / (nx * ny)));
      if (x * x + (y + 18) * (y + 18) + (z - 10) * (z - 10) < radiusMM * radiusMM) sphere.img![i] = 1;
    }
    sphere.colormap = 'red';
    sphere.opacity = 0.6;
    nv.addVolume(sphere);
  };
  stage.slider('Radius (mm)', { min: 5, max: 60, step: 1, value: 30, onInput: make });
  make(30);

  if (stage.preview) stage.every(900, (i) => make(15 + (i % 6) * 8));

  stage.say('A sphere built voxel by voxel in an image made with zerosLike.');
  return stage.dispose;
};

export default mount;
