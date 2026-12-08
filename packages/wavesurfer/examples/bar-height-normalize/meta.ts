// wavesurfer example: Height, Normalize and maxPeak
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Height, Normalize and maxPeak',
  summary: 'barHeight scales the drawing, normalize stretches it to the full height, and maxPeak fixes the reference peak. A quiet clip shows the difference.',
  section: 'Options',
  tags: ['barHeight', 'normalize', 'maxPeak'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/renderer.ts', 'repo/src/renderer-utils.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
