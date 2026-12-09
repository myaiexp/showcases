// ag-charts example: Series Highlighting
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Highlighting',
  summary:
    'Highlighting is on by default. The hovered bar segment is emphasised, the rest of its series dims partially, and the other series dim as well. Hovering a legend item dims the other series.',
  section: 'Interactivity',
  tags: ['highlight', 'highlight.enabled'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
