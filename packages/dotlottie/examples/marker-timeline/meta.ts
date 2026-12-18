// dotlottie example: Marker timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Marker timeline',
  summary:
    'An animation authored with three named markers (bird, explosion, feather). markers() lays them out as a strip, setMarker() makes one the playback segment, and the frame event moves the playhead. Left alone, it plays each marker in turn on every loop.',
  section: 'Highlights',
  tags: ['markers', 'setMarker', 'marker', 'segment', 'resetSegment', 'frame event', 'loop event'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/format/lottie-json/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
