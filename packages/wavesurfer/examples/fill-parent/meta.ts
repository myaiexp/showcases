// wavesurfer example: Fill Parent and Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fill Parent and Zoom',
  summary: 'fillParent stretches a short clip to the container; with it off, minPxPerSec decides the width and the waveform can fall short of the container.',
  section: 'Options',
  tags: ['fillParent', 'minPxPerSec', 'width'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/renderer.ts', 'repo/src/renderer-utils.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
