// party-js example: Toggling a fountain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Toggling a fountain",
  summary:
    "A fountain is a rate with loops: Infinity. The button ends it with end() so the water in the air finishes its flight; a second button uses stop() to remove it at once.",
  section: "Custom effects",
  tags: ['createEffect', 'schedule.rate', 'schedule.loops', 'end', 'stop'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
