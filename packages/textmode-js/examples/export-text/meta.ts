// textmode-js example: Export as text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export as text',
  summary:
    'The running sketch on the left and its characters as plain text on the right, read with toString() several times a second. Choose what stands in for an empty cell, keep or trim trailing spaces, and download the text as a file.',
  section: 'Exporting',
  tags: ['toString', 'saveStrings', 'emptyCharacter', 'preserveTrailingSpaces', 'ExportPlugin'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toString.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveStrings.md',
    'repo/api/textmode.export.js/type-aliases/TXTExportOptions.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
