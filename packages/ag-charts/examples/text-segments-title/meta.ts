// ag-charts example: Multi-Style Title
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Multi-Style Title',
  summary:
    'The title, subtitle and footnote accept an array of segments instead of a string. Each segment sets its own text and may override fontStyle, fontSize, colour or fontFamily, so one heading mixes italics, a larger size and monospace orange.',
  section: 'Layout & Styling',
  tags: ['title.text', 'TextSegment', 'fontStyle', 'fontSize', 'color', 'fontFamily'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
