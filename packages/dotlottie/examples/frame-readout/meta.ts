// dotlottie example: A live frame readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A live frame readout",
  summary:
    "The frame event fires on every drawn frame with the currentFrame in it. Alongside it the player\'s totalFrames, duration (seconds, not the milliseconds the docs claim), speed and mode make a transport display.",
  section: "Playback",
  tags: ['frame', 'currentFrame', 'totalFrames', 'duration', 'speed', 'mode'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
