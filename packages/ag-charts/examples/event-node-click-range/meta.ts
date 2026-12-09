// ag-charts example: Node Click Range
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Node Click Range',
  summary:
    'By default seriesNodeClick only fires when the click lands exactly on a node. nodeClickRange nearest picks the closest node, a number allows that many pixels, and area counts a click anywhere in an area series\' fill.',
  section: 'Events',
  tags: ['nodeClickRange', 'exact', 'nearest', 'area', 'seriesNodeClick'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
