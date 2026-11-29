// party-js example: Confetti lifetime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti lifetime",
  summary:
    "A slider sets how many seconds each piece lives. Pieces fade out over their last second, so very short lifetimes cut the flight short.",
  section: "Confetti",
  tags: ['confetti', 'lifetime'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
