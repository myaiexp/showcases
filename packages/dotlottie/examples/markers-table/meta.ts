// dotlottie example: List markers with markers()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "List markers with markers()",
  summary:
    "markers() returns an array of { name, start, end } in frames (the API page\'s { name, time, duration } does not match 0.83.2). Pick a bundled animation and each of its markers becomes a row that plays on click.",
  section: "Playback",
  tags: ['markers', 'setMarker', 'marker', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
