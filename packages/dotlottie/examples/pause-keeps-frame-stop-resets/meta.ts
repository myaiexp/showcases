// dotlottie example: Pause keeps the frame, stop resets it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pause keeps the frame, stop resets it",
  summary:
    "play(), pause() and stop() as a state machine of their own: isPlaying, isPaused and isStopped are mutually exclusive, and only stop() sends currentFrame back to the start.",
  section: "Playback",
  tags: ['play', 'pause', 'stop', 'isPlaying', 'isPaused', 'isStopped', 'currentFrame'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
