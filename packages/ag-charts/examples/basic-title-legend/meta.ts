// ag-charts example: Title, Subtitle and Legend
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Title, Subtitle and Legend',
  summary:
    'A chart title and subtitle are plain text options. The legend moves to each side of the chart in turn through legend.position.',
  section: 'Getting Started',
  tags: ['title', 'subtitle', 'legend.position'],
  docs: [
    `${D}/create-a-basic-chart/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
