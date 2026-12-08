// billboard-js example: X Extent for Subchart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'X Extent for Subchart',
  summary:
    'axis.x.extent limits how far the subchart brush can be dragged, here to the middle of the series.',
  section: 'Axis',
  tags: ['axis.x.extent', 'subchart.show', 'subchart.init.range'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/interaction/subchart.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
