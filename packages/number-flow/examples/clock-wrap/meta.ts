// number-flow example: Clock Wrap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clock Wrap',
  summary:
    'Two seconds counters side by side, both with trend 1. With digits { 1: { max: 5 } } the tens digit has only six faces, so 59 to 00 rolls forward one step; without it the tens digit spins through 6, 7, 8 and 9.',
  section: 'Digits',
  tags: ['digits', 'max', 'trend', 'minimumIntegerDigits', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
