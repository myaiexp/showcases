// dotlottie example: Scrub with setFrame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scrub with setFrame",
  summary:
    "setFrame() jumps the animation to any frame and draws it, so a range slider becomes a scrubber over totalFrames. The player is paused while you drag; the card sweeps the same slider by itself.",
  section: "Playback",
  tags: ['setFrame', 'currentFrame', 'totalFrames', 'pause'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
