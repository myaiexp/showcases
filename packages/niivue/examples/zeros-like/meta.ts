// niivue example: A Blank Image From a Reference
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Blank Image From a Reference',
  summary:
    'NVImage.zerosLike(reference) makes an empty image on the same grid. Fill its voxels from code, then addVolume shows it as an overlay: here a sphere whose radius you choose.',
  section: 'Image Processing',
  tags: ['zerosLike', 'NVImage', 'addVolume', 'removeVolume'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/nvimage/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
