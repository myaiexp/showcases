// billboard-js example: Bar: zerobased
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bar: zerobased',
  summary:
    'Bars start at 0, so the y axis always includes it. bar.zerobased false lets the axis fit the data, and the bars grow from the axis minimum.',
  section: 'Bar',
  tags: ['bar.zerobased'],
  docs: [
    'repo/src/config/Options/shape/bar.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
