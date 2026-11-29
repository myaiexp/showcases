// dotlottie example: Freeze and unfreeze rendering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Freeze and unfreeze rendering",
  summary:
    "freeze() stops the player\'s frame loop without changing its playback state: it still reports isPlaying, but nothing is drawn until unfreeze(). isFrozen reads the flag and the freeze and unfreeze events announce it.",
  section: "Playback",
  tags: ['freeze', 'unfreeze', 'isFrozen', 'isPlaying'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
