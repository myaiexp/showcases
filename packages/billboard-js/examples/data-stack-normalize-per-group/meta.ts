// billboard-js example: Data: stack.normalize.perGroup
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: stack.normalize.perGroup',
  summary:
    'normalize.perGroup rescales each group on its own. A series that is in no group keeps its real values, here on the y2 axis.',
  section: 'Data',
  tags: ['data.stack.normalize.perGroup', 'data.axes', 'axis.y2'],
  docs: [
    'repo/src/config/Options/data/axis.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
