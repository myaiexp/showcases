// number-flow example: Opacity Timing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Opacity Timing',
  summary:
    "Two compact-notation flows differ only in opacityTiming: 150 ms against 2400 ms, so when the K, M or B suffix and the sign symbols change they snap on the left and drift slowly on the right.",
  section: 'Timings',
  tags: ['opacityTiming', 'format', 'notation', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
