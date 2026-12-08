// number-flow example: Timing Lab
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Timing Lab',
  summary:
    "Sliders set the duration of transformTiming, spinTiming and opacityTiming on one compact-notation flow; in the card three presets loop so fast, normal and slow motion are all seen.",
  section: 'Timings',
  tags: ['transformTiming', 'spinTiming', 'opacityTiming', 'duration', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
