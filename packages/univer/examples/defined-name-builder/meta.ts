// univer example: Defined name builder and scope
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Defined name builder and scope',
  summary: 'A workbook-wide name from newDefinedNameBuilder and a name scoped to one worksheet with FWorksheet.insertDefinedName; the second sheet sees only the workbook name.',
  section: 'Defined names',
  tags: ['newDefinedNameBuilder', 'insertDefinedNameBuilder', 'setScopeToWorksheet', 'setComment', 'getDefinedNames', 'updateDefinedNameBuilder'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/defined-names-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
