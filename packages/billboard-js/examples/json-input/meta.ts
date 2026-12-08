// billboard-js example: Data as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data as JSON',
  summary:
    'data.json takes an object of arrays (series name to values), or an array of records read through data.keys.',
  section: 'Getting Started',
  tags: ['data.json', 'data.keys'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
