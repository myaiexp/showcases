// dotlottie example: An event log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "An event log",
  summary:
    "Subscribes to every playback event (ready, load, play, pause, stop, complete, loop, freeze, unfreeze, destroy) and writes each to a log, with the payload where the event has one. frame and render are left out because they fire every frame.",
  section: "Events",
  tags: ['addEventListener', 'ready', 'load', 'play', 'pause', 'stop', 'complete', 'loop', 'freeze', 'unfreeze'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/getting-started/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
