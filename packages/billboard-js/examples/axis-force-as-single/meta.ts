// billboard-js example: Force X Axis As Single
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Force X Axis As Single',
  summary:
    'With separate x values per series a scatter chart picks the nearest point under the pointer; axis.x.forceAsSingle makes it behave like a shared x axis instead.',
  section: 'Axis',
  tags: ['axis.x.forceAsSingle', 'data.xs', 'tooltip.show'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/Chart/api/tooltip.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
