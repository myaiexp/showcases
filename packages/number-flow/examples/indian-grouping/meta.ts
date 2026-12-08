// number-flow example: Indian Grouping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Indian Grouping',
  summary:
    "Climbs a value from hundreds to billions in en-IN next to en-US: the Indian lakh and crore grouping puts separators after the first three digits and then every two, and the commas move as digits are added.",
  section: 'Format and locales',
  tags: ['locales', 'format', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
