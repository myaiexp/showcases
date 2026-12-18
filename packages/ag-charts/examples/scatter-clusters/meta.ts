// ag-charts example: Scatter Clusters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Scatter Clusters',
  summary:
    'Three scatter series of 400 points each, one per kind of fish, with their own data arrays, marker shapes and translucent fills so dense clusters stay readable. xName and yName label the tooltip, and the legend shows each series with its marker shape.',
  section: 'Highlights',
  tags: ['scatter', 'shape', 'fillOpacity', 'xName', 'yName', 'series data'],
  docs: [`${D}/scatter-series/index.mdoc`, `${D}/markers/index.mdoc`, `${D}/data-configuration/index.mdoc`],
  provenance: 'pure',
  added: '2026-12-09',
});
