// number-flow example: Stopwatch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stopwatch',
  summary:
    'A running stopwatch from three two-digit flows: hundredths update every 50 ms with a short linear spinTiming and trend 1, seconds wrap 59 → 00 through digits, and all three carry the docs’ data-will-change attribute for numbers that change constantly.',
  section: 'Highlights',
  tags: ['data-will-change', 'spinTiming', 'trend', 'digits', 'minimumIntegerDigits'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/ssr.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
