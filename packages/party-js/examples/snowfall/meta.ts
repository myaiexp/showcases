// party-js example: Snowfall
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snowfall',
  summary:
    'One endless effect: a live emission rate, flakes spawned along a rect wider than the pane, circles mixed with a custom-drawn crystal that tumbles in 3D, gravity balanced by drag for a slow terminal velocity, and a sway behavior that stores a phase per particle in a WeakMap and adds a live wind.',
  section: 'Highlights',
  tags: ['createEffect', 'loops: Infinity', 'rate', 'emitFrom', 'custom shape', 'pick', 'Behavior init', 'drag', 'gravity', 'fade'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
