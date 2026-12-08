// pts example: Group Zip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Zip',
  summary:
    'A line of wandering Pts is read as columns: zipSlice(0) gathers every x value and zipSlice(1) every y value. Rug marks and a bounding box come from their min and max.',
  section: 'Group',
  tags: ['Group.zipSlice', 'Group.$zip', 'Pt.minValue', 'Pt.maxValue'],
  docs: ['repo/guide/md/_0300_Group.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
