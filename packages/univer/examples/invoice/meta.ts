// univer example: Invoice that fills itself
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Invoice that fills itself',
  summary:
    'A printed-looking invoice laid out with the Range API: a merged rich-text title, hidden gridlines, borders, date and euro formats, and line items that arrive one by one while their formula totals and VAT follow.',
  section: 'Highlights',
  tags: ['setNumfmtLocal', 'merge', 'newRichText', 'setRichTextValueForCell', 'setBorder', 'setNumberFormat', 'setHiddenGridlines', 'clearContent'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/rich-text-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
