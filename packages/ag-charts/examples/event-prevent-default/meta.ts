// ag-charts example: Preventing the Default Action
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Preventing the Default Action',
  summary:
    'Calling event.preventDefault() in a legendItemClick listener stops the built-in series toggle. This listener swallows two clicks out of every three, so a series only hides on every third click.',
  section: 'Events',
  tags: ['preventDefault', 'defaultPrevented', 'legendItemClick', 'seriesVisibilityChange'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
