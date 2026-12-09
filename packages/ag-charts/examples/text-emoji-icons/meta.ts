// ag-charts example: Emoji in Text
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Emoji in Text',
  summary:
    'Emoji render through the native canvas, with no API changes. The axis labels use a number emoji segment before the category name, and the title mixes emoji with bold and coloured text in one array.',
  section: 'Layout & Styling',
  tags: ['emoji', 'TextSegment', 'verticalAlign', 'label.formatter'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
