// party-js example: Schedule shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Schedule shapes",
  summary:
    "Pick single, double, stream or endless and fire. The same particle recipe is driven by four different schedules: bursts, a timed rate and a rate with loops: Infinity.",
  section: "How effects work",
  tags: ['createEffect', 'schedule.bursts', 'schedule.rate', 'schedule.loops', 'schedule.duration', 'end'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/emitter/schedule.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
