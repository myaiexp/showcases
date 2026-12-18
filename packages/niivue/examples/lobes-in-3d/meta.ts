// niivue example: Lobes in 3D
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lobes in 3D',
  summary:
    'A label atlas over the MNI152 brain: setColormapLabel names and colours each lobe, a clip plane opens the render, and locationChange reports the region under the crosshair.',
  section: 'Highlights',
  tags: ['setColormapLabel', 'labels', 'setClipPlane', 'locationChange'],
  docs: [
    'repo/packages/docs/docs/atlas.mdx',
    'repo/packages/docs/docs/colormaps2.mdx',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/nvimage/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
