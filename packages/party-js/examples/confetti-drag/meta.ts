// party-js example: Confetti drag
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti drag",
  summary:
    "A slider sets the terminal falling speed in px/s. Unlike the drag() behavior it is a speed, not a rate: lower values drift down slowly and fly less far.",
  section: "Confetti",
  tags: ['confetti', 'drag', 'range'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
