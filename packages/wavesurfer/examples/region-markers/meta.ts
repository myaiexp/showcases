// wavesurfer example: Markers Without an End
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Markers Without an End',
  summary:
    'A region given only a start is a marker: a flag at one moment. Drop markers at the playhead, drag them, click to seek.',
  section: 'Regions',
  tags: ['addRegion', 'marker', 'region-updated', 'region-clicked', 'setTime'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
