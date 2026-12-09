// ag-charts example: Scatter Labels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Scatter Labels',
  summary:
    'A scatter series labels its points from a labelKey field. Labels are only placed where they overlap neither markers nor other labels, so a slider that enlarges the markers makes labels disappear.',
  section: 'Scatter & Bubble',
  tags: ['scatter', 'label', 'labelKey', 'collision'],
  docs: [
    `${D}/scatter-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
