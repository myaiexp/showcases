// niivue example: Label Colormap for Segmentations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Label Colormap for Segmentations',
  summary:
    'setColormapLabel gives an indexed image discrete colours and names. The crosshair readout then reports the label under it (air, CSF, gray, white) instead of a number.',
  section: 'Colormaps',
  tags: ['setColormapLabel', 'labels', 'onLocationChange', 'updateGLVolume'],
  docs: ['repo/packages/docs/docs/colormaps2.mdx', 'repo/packages/niivue/src/nvimage/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
