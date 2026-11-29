// dotlottie example: Play a segment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Play a segment",
  summary:
    "setSegment(start, end) restricts playback to a frame range and segment reads it back; resetSegment() (undocumented, but in the types) restores the whole animation.",
  section: "Playback",
  tags: ['setSegment', 'resetSegment', 'segment', 'totalFrames'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
