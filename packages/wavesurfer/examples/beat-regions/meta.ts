// wavesurfer example: Beat Grid Regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Beat Grid Regions',
  summary:
    'Regions built from a data array: one per half second of a drum loop, labelled kick or snare. The beat under the playhead lights up.',
  section: 'Regions',
  tags: ['addRegion', 'region-in', 'region.setOptions', 'avoidOverlapping'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
