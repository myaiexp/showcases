// g2 example: jitter: spreading overlapping points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "jitter: spreading overlapping points",
  summary:
    'Cars by cylinder count and origin, two categorical axes where every point would land on the same spot. jitter scatters them within their cell, padding keeps them off the edges.',
  section: "Transform",
  tags: ['jitter', 'padding', 'paddingX', 'paddingY', 'random'],
  docs: [
    'repo/site/docs/manual/core/transform/jitter.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
