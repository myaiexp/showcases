// party-js example: Anatomy of an effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Anatomy of an effect",
  summary:
    "A button fires a custom effect whose four options are annotated in the code: origin, schedule, particleInit and behaviors.",
  section: "How effects work",
  tags: ['createEffect', 'origin', 'schedule', 'particleInit', 'behaviors', 'measureTarget'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
