// party-js example: Duration and loops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Duration and loops",
  summary:
    "Sliders set a schedule duration and loops count with one burst per loop, so the bursts repeat every duration seconds for loops times.",
  section: "How effects work",
  tags: ['createEffect', 'schedule.duration', 'schedule.loops', 'schedule.bursts'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/emitter/schedule.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
