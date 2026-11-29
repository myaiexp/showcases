// party-js example: Confetti count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti count",
  summary:
    "Choose a fixed count or a range() sampler. A sampler is evaluated once per burst and rounded to an integer.",
  section: "Confetti",
  tags: ['confetti', 'count', 'range'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
