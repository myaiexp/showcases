// univer example: Define a name for a range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Define a name for a range',
  summary: 'A name is bound to a cell reference and used inside a formula. Changing the reference with setRef changes every formula that uses the name.',
  section: 'Defined names',
  tags: ['insertDefinedName', 'getDefinedName', 'setRef', 'deleteDefinedName', 'getDefinedNames'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/defined-names-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
