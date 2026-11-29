// party-js example: A throwing behavior
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A throwing behavior",
  summary:
    "Two streams, one with a behavior that throws after 0.5 s. That effect ends with finished \"stopped\" and an error in the console, while the other continues and completes.",
  section: "How effects work",
  tags: ['createEffect', 'Behavior', 'finished', 'EffectResult'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
