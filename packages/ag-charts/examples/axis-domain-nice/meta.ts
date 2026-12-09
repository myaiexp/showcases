// ag-charts example: Axis Domain: Nice
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Domain: Nice',
  summary:
    'By default a continuous axis extends to round start and stop values. Setting nice to false uses the exact data bounds, and the toggle shows the difference.',
  section: 'Axes',
  tags: ['nice'],
  docs: [
    `${D}/axes-domain/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
