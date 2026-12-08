// billboard-js example: Data: order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: order',
  summary:
    'data.order decides the stacking order of grouped series. asc puts the smallest series at the bottom, null keeps the order the data was given in.',
  section: 'Data',
  tags: ['data.order', 'data.groups'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
