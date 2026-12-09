// niivue example: A Label Atlas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Label Atlas',
  summary:
    'An atlas is an image whose voxels are region numbers. setColormapLabel gives each number a colour and a name, so the overlay shows discrete regions instead of a smooth gradient.',
  section: 'Atlases',
  tags: ['setColormapLabel', 'colormapLabel', 'loadVolumes', 'updateGLVolume'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/colortables.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
