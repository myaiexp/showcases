// g2 example: Time scale mask and ticks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time scale mask and ticks",
  summary:
    'Daily Seattle temperatures on a time x scale. mask sets how tick labels are formatted, tickCount how many appear and utc whether they read in UTC.',
  section: "Scale",
  tags: ['scale', 'time', 'mask', 'tickCount', 'utc', 'nice'],
  docs: [
    'repo/site/docs/manual/core/scale/time.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
