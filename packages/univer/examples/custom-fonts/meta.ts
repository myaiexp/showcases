// univer example: Custom font list
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom font list',
  summary: 'The font selector gets extra entries from the preset option customFontFamily; univerAPI.addFonts adds more later. Cells here use the listed families.',
  section: 'Sheets UI',
  tags: ['customFontFamily', 'addFonts', 'FontCategory', 'IFontConfig'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/ui/fonts-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
