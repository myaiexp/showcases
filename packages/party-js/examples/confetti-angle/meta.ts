// party-js example: Confetti angle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti angle",
  summary:
    "A slider turns the whole burst around. angle is measured counter-clockwise from +x, so 0 is right, 90 is up (the default) and 180 is left.",
  section: "Confetti",
  tags: ['confetti', 'angle', 'spread'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
