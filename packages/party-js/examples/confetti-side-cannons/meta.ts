// party-js example: Confetti side cannons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti side cannons",
  summary:
    "Two small cannon elements in the bottom corners fire confetti at 60 and 120 degrees, so the bursts cross in the middle. Each cannon is passed as the target.",
  section: "Confetti",
  tags: ['confetti', 'angle', 'spread', 'startVelocity'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
