// niivue example: Name the Region Under the Crosshair
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Name the Region Under the Crosshair',
  summary:
    'The locationChange event carries the voxel values under the crosshair. For an atlas layer that value indexes the label list, so the region name can be shown in your own UI.',
  section: 'Atlases',
  tags: ['locationChange', 'values', 'setColormapLabel'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
