// party-js example: Live rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Live rate",
  summary:
    "A slider drives schedule.rate through a live value, () => rate, read again each step. At 0 the stream pauses and resumes without making up the particles it skipped.",
  section: "How effects work",
  tags: ['createEffect', 'schedule.rate', 'Live', 'end'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/emitter/schedule.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
