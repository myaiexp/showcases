// dotlottie example: Lifecycle events as indicator lights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Lifecycle events as indicator lights",
  summary:
    "Each lifecycle event (ready, load, play, pause, stop, complete) lights a chip for a moment, so the order a player moves through them is visible: constructed, ready, load, play, and then whatever the buttons trigger.",
  section: "Events",
  tags: ['ready', 'load', 'play', 'pause', 'stop', 'complete'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
