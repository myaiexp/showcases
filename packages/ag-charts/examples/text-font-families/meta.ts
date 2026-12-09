// ag-charts example: Font Families
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Font Families',
  summary:
    'Every chart element has fontFamily, fontSize and fontWeight options. A family is a CSS font-family string or an array of fallbacks, and here the title, subtitle and each axis use a different system font stack.',
  section: 'Layout & Styling',
  tags: ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
