// ag-charts example: Label Collision: Always Show and Threshold
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Label Collision: Always Show and Threshold',
  summary:
    'collision.alwaysShow keeps labels visible even when they overlap, or false hides them when there is no room. collision.threshold sets the pixel gap labels must keep from each other.',
  section: 'Data Elements',
  tags: ['label.collision.alwaysShow', 'label.collision.threshold'],
  docs: [
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
