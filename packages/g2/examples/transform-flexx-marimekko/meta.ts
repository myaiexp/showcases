// g2 example: flexX Marimekko chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "flexX Marimekko chart",
  summary:
    'Market segments as a Marimekko: flexX makes each market as wide as its total, then stackY and normalizeY stack the segments to full height.',
  section: "Transform",
  tags: ['flexX', 'stackY', 'normalizeY', 'reducer'],
  docs: [
    'repo/site/docs/manual/core/transform/flexX.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
    'repo/site/docs/manual/core/transform/normalizeY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
