// pts example: Map Range Markers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Map Range Markers',
  summary:
    'The pointer\'s x position goes through Num.mapToRange, Num.clamp, Num.boundValue and Num.normalizeValue with Num.lerp, each shown as a marker on its own track.',
  section: 'Num & Shaping',
  tags: ['Num.mapToRange', 'Num.clamp', 'Num.boundValue', 'Num.normalizeValue', 'Num.lerp'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
