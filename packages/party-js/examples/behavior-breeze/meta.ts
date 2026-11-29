// party-js example: A breeze behavior with options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A breeze behavior with options',
  summary:
    'Bubbles rise while breeze(strength) adds sideways speed scaled by ctx.dt. A slider rebuilds the effect with another strength, including negative for a breeze from the right.',
  section: 'Behaviors',
  tags: ['Behavior', 'BehaviorUpdateContext.dt', 'Effect.end'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/behavior.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
