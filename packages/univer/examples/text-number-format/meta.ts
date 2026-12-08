// univer example: Keep numbers as text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keep numbers as text',
  summary: 'Text starting with 0 is converted to a number automatically. Setting the cell to the text number format (DEFAULT_TEXT_FORMAT_EXCEL) keeps "012.0" as typed.',
  section: 'Number formats',
  tags: ['DEFAULT_TEXT_FORMAT_EXCEL', 'setNumberFormat', 'disableTextFormatAlert'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
