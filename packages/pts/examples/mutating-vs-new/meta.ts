// pts example: Mutating or New
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mutating or New',
  summary:
    'Two rows take the same steps: $add leaves the start Pt where it is and returns a fresh Pt each time, while add moves the one Pt itself.',
  section: 'Pt',
  tags: ['Pt.add', 'Pt.$add', 'Pt.clone'],
  docs: ['repo/guide/md/_0200_Pt.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
