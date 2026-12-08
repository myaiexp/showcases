// pts example: Multiple Players
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multiple Players',
  summary:
    'A grid, an orbit of six dots and a pointer halo are three separate players on one space. Each can be added or removed on its own while the others keep drawing.',
  section: 'Space',
  tags: ['space.add', 'space.remove', 'IPlayer', 'Create.gridPts'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
