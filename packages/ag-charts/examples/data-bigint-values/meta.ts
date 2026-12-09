// ag-charts example: BigInt Values
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'BigInt Values',
  summary:
    'A field of bigint values beyond the safe integer range plots on a number axis. A label formatter turns the huge numbers into readable trillions.',
  section: 'Data',
  tags: ['bigint', 'number axis', 'label.formatter'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
