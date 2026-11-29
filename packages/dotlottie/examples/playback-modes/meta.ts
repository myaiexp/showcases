// dotlottie example: Playback modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Playback modes",
  summary:
    "setMode() picks forward, reverse, bounce or reverse-bounce (the playback page calls the last one bounce-reverse, which the player rejects). A frame bar shows the direction each mode travels.",
  section: "Playback",
  tags: ['setMode', 'mode', 'forward', 'reverse', 'bounce', 'reverse-bounce'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
