// party-js example: Confetti startVelocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti startVelocity",
  summary:
    "A slider sets how fast pieces leave, in px/s. Drag brakes them within a fraction of a second, so the distance they travel is roughly startVelocity * drag / gravity.",
  section: "Confetti",
  tags: ['confetti', 'startVelocity', 'range'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
