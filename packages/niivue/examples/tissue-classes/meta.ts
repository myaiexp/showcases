// niivue example: Tissue Classes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tissue Classes',
  summary:
    'A segmentation with air, CSF, grey and white matter uses an indexed colormap with the I field naming the voxel value of each entry, so classes keep their colours whatever the numbers are.',
  section: 'Atlases',
  tags: ['setColormapLabel', 'I', 'labels'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/colortables.ts',
    'repo/packages/docs/docs/loading.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
