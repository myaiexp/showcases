// pts example: Pointer Trail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer Trail',
  summary:
    'The Group guide\'s trail: the last 50 pointer positions kept in a Group with push and shift, drawn as a line with one circle for every five Pts.',
  section: 'Group',
  tags: ['Group.push', 'Group.segments', 'Group.centroid', 'Circle.fromCenter'],
  docs: ['repo/guide/md/_0300_Group.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
