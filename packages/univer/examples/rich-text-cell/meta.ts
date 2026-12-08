// univer example: Rich text in a cell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rich text in a cell',
  summary: 'univerAPI.newRichText builds text with styled runs (bold red, italic blue); setRichTextValueForCell puts it in a cell and getValue(true) reads it back.',
  section: 'Styles and rich text',
  tags: ['newRichText', 'insertText', 'setStyle', 'setRichTextValueForCell', 'setRichTextValues', 'toPlainText'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/rich-text-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
