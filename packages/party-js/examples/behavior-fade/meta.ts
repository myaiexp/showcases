// party-js example: fade in and out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'fade in and out',
  summary:
    'Dots live for three seconds under fade(in, out). Sliders set the two durations in seconds, 0 skips a half, and overlapping transitions never reach full opacity.',
  section: 'Behaviors',
  tags: ['fade'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/fade.ts',
    'repo/src/behavior/envelope.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
