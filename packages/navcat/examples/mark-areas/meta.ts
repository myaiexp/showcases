// navcat example: Mark areas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mark areas',
  summary:
    'After erosion, areas are painted onto the compact heightfield with markBoxArea, markRotatedBoxArea, markConvexPolyArea and markCylinderArea; each area id gets its own colour in createCompactHeightfieldSolidHelper. Toggle the four shapes and turn the rotated box.',
  section: 'Generation Pipeline',
  tags: ['markBoxArea', 'markRotatedBoxArea', 'markConvexPolyArea', 'markCylinderArea', 'createCompactHeightfieldSolidHelper'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
