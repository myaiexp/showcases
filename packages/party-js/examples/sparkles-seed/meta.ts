// party-js example: Sparkles seed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sparkles seed",
  summary:
    "Two buttons: seed: 3 draws the same sparkle burst on every click, the unseeded one differs each time.",
  section: "Sparkles",
  tags: ['sparkles', 'seed'],
  docs: [
    'repo/docs/src/content/docs/effects/sparkles.mdx',
    'repo/src/effects/sparkles.ts',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
