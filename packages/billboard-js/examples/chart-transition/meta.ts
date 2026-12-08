// billboard-js example: Transition Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transition Duration',
  summary:
    'transition.duration sets how long updates animate, and 0 makes them instant; the slider changes it before each reload.',
  section: 'Chart Options',
  tags: ['transition.duration', 'chart.load'],
  docs: [
    'repo/src/config/Options/common/main.ts',
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
