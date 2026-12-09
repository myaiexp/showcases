// Colours and names for the 13 labels of the generated lobe atlas, in the shape setColormapLabel wants
import { LOBES } from '../../shared/volumes.ts';

// One colour per region, with left and right of a lobe in related hues.
const rgb: [number, number, number][] = [
  [0, 0, 0],
  [230, 80, 70], [250, 130, 110], // frontal
  [70, 160, 90], [110, 200, 130], // parietal
  [70, 110, 220], [110, 150, 250], // temporal
  [240, 200, 60], [250, 225, 110], // occipital
  [160, 90, 200], [190, 130, 230], // cerebellum
  [90, 90, 90], [140, 140, 140], // deep grey
];

/** A label colormap: R, G, B, the voxel value each entry stands for (I) and the region names. */
export const LOBE_COLORMAP = {
  R: rgb.map((c) => c[0]),
  G: rgb.map((c) => c[1]),
  B: rgb.map((c) => c[2]),
  A: rgb.map((_, i) => (i === 0 ? 0 : 255)),
  I: rgb.map((_, i) => i),
  labels: [...LOBES],
};
