// g2 example: Smoothing a price series with ema
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Smoothing a price series with ema",
  summary:
    'Apple closing prices with an exponential moving average over the faint raw line. alpha sets the smoothing and as writes the result to a new field.',
  section: "Data",
  tags: ['data', 'transform', 'ema', 'alpha', 'as', 'field'],
  docs: [
    'repo/site/docs/manual/core/data/ema.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
