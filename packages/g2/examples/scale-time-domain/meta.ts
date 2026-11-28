// g2 example: Time scale domain window
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time scale domain window",
  summary:
    'Global temperature anomalies with the time scale\'s domain clipped to a window of years by domainMin and domainMax, and nice rounding the ends.',
  section: "Scale",
  tags: ['scale', 'time', 'domain', 'domainMin', 'domainMax', 'nice'],
  docs: [
    'repo/site/docs/manual/core/scale/time.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
