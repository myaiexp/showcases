// party-js example: Pause skips time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pause skips time",
  summary:
    "A two-second stream is paused for two seconds then resumed. The particles freeze while paused and continue without jumping ahead; the log shows the wall time against effect time.",
  section: "How effects work",
  tags: ['createEffect', 'Effect', 'pause', 'resume', 'finished'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
