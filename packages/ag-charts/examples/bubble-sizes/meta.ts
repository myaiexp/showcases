// ag-charts example: Bubble Size Options
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bubble Size Options',
  summary:
    'A bubble series maps sizeKey values to marker sizes between minSize and maxSize. sizeMode switches between diameter and area scaling, and sizeDomain fixes the value range so sizes stay comparable. A slider and a select change them.',
  section: 'Scatter & Bubble',
  tags: ['bubble', 'sizeKey', 'minSize', 'maxSize', 'sizeMode', 'sizeDomain'],
  docs: [
    `${D}/bubble-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
