// party-js example: Confetti seed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti seed",
  summary:
    "Two buttons: one fires confetti with seed: 7 and draws the identical burst on every click, the other has no seed and differs each time.",
  section: "Confetti",
  tags: ['confetti', 'seed'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
