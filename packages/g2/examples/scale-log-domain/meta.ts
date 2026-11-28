// g2 example: Log scale domain and base
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Log scale domain and base",
  summary:
    'Total deaths per year from natural disasters on a log y scale. The domain must stay above zero, so domainMin sits at 1000; base 2 and base 10 give different tick spacing.',
  section: "Scale",
  tags: ['scale', 'log', 'base', 'domainMin', 'domainMax', 'tickCount'],
  docs: [
    'repo/site/docs/manual/core/scale/log.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
