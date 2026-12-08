// number-flow example: Countdown mm:ss
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Countdown mm:ss',
  summary:
    'A minutes:seconds countdown from two number-flows. The seconds flow sets digits { 1: { max: 5 } } and trend -1, so 00 to 59 steps down one face instead of spinning through nine.',
  section: 'Digits',
  tags: ['digits', 'max', 'trend', 'minimumIntegerDigits', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
