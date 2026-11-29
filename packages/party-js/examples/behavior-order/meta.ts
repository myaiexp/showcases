// party-js example: Order of behaviors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Order of behaviors',
  summary:
    'A pulse behavior listed after scale() makes particles pulse while they grow and shrink; listed before it, scale() overwrites the size every step and nothing pulses.',
  section: 'Behaviors',
  tags: ['scale', 'Behavior'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/scale.ts',
    'repo/src/behavior/envelope.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
