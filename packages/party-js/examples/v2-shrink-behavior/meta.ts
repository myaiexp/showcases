// party-js example: The shrink behavior
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The shrink behavior",
  summary:
    "v2 relative module as a v3 behavior: init stores each particle starting size in a WeakMap, update scales it by 1 - age / lifetime. Dots of all sizes shrink proportionally.",
  section: "Migrating from v2",
  tags: ['createEffect', 'Behavior', 'BehaviorObject', 'Particle', 'gravity'],
  docs: [
    'repo/docs/src/content/docs/migrating-from-v2.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
