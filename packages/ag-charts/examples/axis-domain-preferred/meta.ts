// ag-charts example: Axis Domain: Preferred Bounds
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Domain: Preferred Bounds',
  summary:
    'preferredMin and preferredMax set bounds the data can still extend. The slider scales the data to show the domain stretching when values leave the preferred range.',
  section: 'Axes',
  tags: ['preferredMin', 'preferredMax', 'nice'],
  docs: [
    `${D}/axes-domain/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
