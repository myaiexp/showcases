// number-flow example: Compact Long
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Compact Long',
  summary:
    "Climbs a value from hundreds through thousands, millions and billions with compactDisplay 'long', so the unit word (thousand, million, billion) fades while the digits spin.",
  section: 'Format and locales',
  tags: ['format', 'notation', 'compactDisplay', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
