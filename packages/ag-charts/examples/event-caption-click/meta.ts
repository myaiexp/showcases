// ag-charts example: Caption Click Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Caption Click Events',
  summary:
    'The title, subtitle and footnote can be clicked. A caption\'s own listener fires for that caption, and the chart-level captionClick hears all three and reports the captionType and text. The title has both, so it logs twice.',
  section: 'Events',
  tags: ['captionClick', 'title.listeners', 'captionType', 'text'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
