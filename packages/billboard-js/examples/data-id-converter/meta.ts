// billboard-js example: Data: idConverter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: idConverter',
  summary:
    'data.idConverter rewrites every series id as it is read. Here ids arrive as CPU_LOAD and MEM_USED and become readable lowercase names.',
  section: 'Data',
  tags: ['data.idConverter'],
  docs: [
    'repo/src/config/Options/data/data.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
