// univer example: Register a custom range theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Register a custom range theme',
  summary: 'A theme with header, striped and last-row styles is created with createRangeThemeStyle, registered, and applied with useThemeStyle. unregisterRangeTheme removes it.',
  section: 'Styles and rich text',
  tags: ['createRangeThemeStyle', 'registerRangeTheme', 'unregisterRangeTheme', 'useThemeStyle', 'headerRowStyle', 'secondRowStyle'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-theme-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
