// niivue example: Statistics of a Drawing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Statistics of a Drawing',
  summary:
    'getDescriptives with drawingIsMask reports the volume and mean brightness of everything you have drawn. Here the number follows an ellipsoid you resize.',
  section: 'Drawing',
  tags: ['getDescriptives', 'drawingIsMask', 'drawEllipseMask', 'volumeML'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/descriptives.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
