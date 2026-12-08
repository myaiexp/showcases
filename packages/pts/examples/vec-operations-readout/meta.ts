// pts example: Vec Operations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vec Operations',
  summary:
    'Two vectors, one turning and one held by the pointer, go through Vec.add, subtract, dot, cross2D, magnitude and unit on plain arrays. The sum, difference and projection are drawn and every value is printed.',
  section: 'Mat & Vec',
  tags: ['Vec.add', 'Vec.subtract', 'Vec.dot', 'Vec.cross2D', 'Vec.magnitude', 'Vec.unit', 'Vec.multiply'],
  docs: ['repo/docs.md', 'repo/src/LinearAlgebra.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
