// party-js example: Fire from a point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fire from a point",
  summary:
    "Click anywhere in the pane and confetti fires from that spot. The target is a point, { x: event.pageX, y: event.pageY }, in page coordinates.",
  section: "Quickstart",
  tags: ['confetti', 'EffectTarget'],
  docs: [
    'repo/docs/src/content/docs/quickstart.mdx',
    'repo/src/effects/target.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
