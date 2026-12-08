// billboard-js example: Data as Columns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data as Columns',
  summary:
    'data.columns takes one array per series, name first and values after it. Loading again with the same name replaces that series.',
  section: 'Getting Started',
  tags: ['data.columns', 'chart.load'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
