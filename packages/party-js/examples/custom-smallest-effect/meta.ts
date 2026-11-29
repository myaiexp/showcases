// party-js example: The smallest effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The smallest effect",
  summary:
    "Click the pane to start a custom effect: an origin, a one-burst schedule and a particleInit with only size, color, shape, lifetime and a velocity.",
  section: "Custom effects",
  tags: ['createEffect', 'origin', 'schedule', 'particleInit', 'cone', 'measureTarget'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
