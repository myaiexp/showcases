// number-flow example: Rounding Increment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rounding Increment',
  summary:
    "Four currency flows share roundingIncrement 5 (nickel rounding) and differ only in roundingMode: halfExpand, ceil, floor and trunc, so one price lands on different rounded amounts.",
  section: 'Format and locales',
  tags: ['format', 'roundingIncrement', 'roundingMode', 'currency', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
