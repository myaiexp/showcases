// g2 example: Log scale for GDP
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Log scale for GDP",
  summary:
    'Countries by GDP per head and life expectancy. A select switches the x scale between linear and log and sets the log base: the log scale spreads the poor countries out.',
  section: "Scale",
  tags: ['scale', 'log', 'linear', 'base', 'type'],
  docs: [
    'repo/site/docs/manual/core/scale/log.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
