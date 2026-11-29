// party-js example: Sway with init and a WeakMap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sway with init and a WeakMap',
  summary:
    'A behavior object with init() and update() gives each bubble a phase from ctx.rng, stored in a WeakMap. Left, all bubbles share one phase and sway in step; right, each has its own.',
  section: 'Behaviors',
  tags: ['BehaviorObject', 'BehaviorInitContext.rng', 'Particle'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/behavior.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
