// party-js example: Level-up badge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Level-up badge',
  summary:
    'A badge slides in with the Web Animations API while a stream of twinkling stars follows it: the effect’s origin and its emitFrom area are both live values that call measureTarget() every frame. Confetti bursts when it lands, and end() lets the glitter die out.',
  section: 'Highlights',
  tags: ['origin (live)', 'Live', 'measureTarget', 'emitFrom (live)', 'twinkle', 'end', 'confetti'],
  docs: [
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/quickstart.mdx',
    'repo/src/emitter/spawn.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
