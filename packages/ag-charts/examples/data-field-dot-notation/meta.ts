// ag-charts example: Field Dot Notation
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Field Dot Notation',
  summary:
    'A series reads nested fields such as user.name through dot notation. The right chart has records whose field names really contain a dot, and suppressFieldDotNotation: true makes the same keys read them literally.',
  section: 'Data',
  tags: ['xKey', 'suppressFieldDotNotation'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
