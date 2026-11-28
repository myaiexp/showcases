// g2 example: Joining a lookup table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Joining a lookup table",
  summary:
    'Orders carry only a region code. The join transform pulls each region\'s name from a second table with on and select, and unknown labels the codes that have no match.',
  section: "Data",
  tags: ['data', 'transform', 'join', 'on', 'select', 'as', 'unknown'],
  docs: [
    'repo/site/docs/manual/core/data/join.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
