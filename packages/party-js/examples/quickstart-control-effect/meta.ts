// party-js example: Control a running effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Control a running effect",
  summary:
    "Fire confetti with a long lifetime, then pause, resume, end or stop the handle it returned. A log line shows what the finished promise resolved with.",
  section: "Quickstart",
  tags: ['confetti', 'Effect', 'pause', 'resume', 'end', 'stop', 'finished'],
  docs: [
    'repo/docs/src/content/docs/quickstart.mdx',
    'repo/src/effects/effect.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
