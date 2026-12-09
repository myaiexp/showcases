// ag-charts example: Label Line Height
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Label Line Height',
  summary:
    'Category labels with a line break span two lines, and lineHeight sets the distance between them in pixels next to fontSize. Sliders change both, and leaving lineHeight out restores the font\'s natural line height.',
  section: 'Layout & Styling',
  tags: ['lineHeight', 'fontSize', 'label'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
