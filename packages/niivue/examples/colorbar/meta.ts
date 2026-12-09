// niivue example: Colorbar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colorbar',
  summary:
    'opts.isColorbar draws a colorbar for the volumes; setting colorbarVisible to false on a volume hides its bar, which is how you keep only the overlay\'s.',
  section: 'Colormaps',
  tags: ['isColorbar', 'colorbarVisible', 'updateGLVolume'],
  docs: ['repo/packages/docs/docs/colormaps.mdx', 'repo/packages/docs/docs/thresholding.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
