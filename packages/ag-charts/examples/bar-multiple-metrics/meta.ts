// ag-charts example: Multiple Metrics Over a Target
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Multiple Metrics Over a Target',
  summary:
    'An ungrouped target series spans each category while two grouped series share the category width in front of it. Their widthRatio is relative to the group share.',
  section: 'Data Elements',
  tags: ['grouped', 'widthRatio'],
  docs: [
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
