// wavesurfer example: Region Events Log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Region Events Log',
  summary:
    'A running log of every region event: created, updated, clicked, double-clicked, in and out.',
  section: 'Regions',
  tags: ['region-created', 'region-updated', 'region-clicked', 'region-double-clicked', 'region-in', 'region-out'],
  docs: ['repo/README.md', 'repo/src/plugins/regions.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
