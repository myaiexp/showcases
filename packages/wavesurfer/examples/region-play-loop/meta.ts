// wavesurfer example: Play and Loop a Region
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Play and Loop a Region',
  summary:
    'region.play(stopAtEnd) with and without stopping, plus a loop made by replaying the region on region-out.',
  section: 'Regions',
  tags: ['region.play', 'stopAtEnd', 'region-in', 'region-out'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
