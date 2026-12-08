// pts example: Float32 and Equals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Float32 and Equals',
  summary:
    'A Pt stores 32-bit floats, so 0.1 does not equal 0.1 exactly. equals() takes a threshold, and the green square shows how close the pointer must be.',
  section: 'Pt',
  tags: ['Pt.equals', 'Float32Array', 'Pt.toString'],
  docs: ['repo/guide/md/_0200_Pt.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
