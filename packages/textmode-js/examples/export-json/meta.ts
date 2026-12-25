// textmode-js example: Export as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Export as JSON',
  summary:
    'The sketch as structured data: toJSON() returns a document with its layers, cells and colours, and toJSONString() writes it out. Export one layer or the whole stack, and compare the sizes of the pretty and compact forms.',
  section: 'Exporting',
  tags: ['toJSON', 'toJSONString', 'saveJSON', 'target', 'colorMode'],
  docs: [
    'repo/docs/exporting.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toJSON.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/toJSONString.md',
    'repo/api/textmode.export.js/interfaces/TextmodeExportAPI/methods/saveJSON.md',
    'repo/api/textmode.export.js/type-aliases/JSONExportOptions.md',
  ],
  provenance: 'pure',
  added: '2026-12-25',
});
