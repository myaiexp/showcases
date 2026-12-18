// number-flow example: Launch Countdown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Launch Countdown',
  summary:
    'Days, hours, minutes and seconds as four two-digit flows with trend -1, so every digit spins down; digits caps the tens of minutes and seconds at 5 (and of hours at 2), so 00 wraps to 59 in one step like a clock.',
  section: 'Highlights',
  tags: ['digits', 'trend', 'minimumIntegerDigits', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/site/src/pages/[...framework]/_Digits.astro'],
  provenance: 'pure',
  added: '2026-12-08',
});
