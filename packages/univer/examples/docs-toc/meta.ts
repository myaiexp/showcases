// univer example: Table of contents
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Table of contents",
  summary: "Registering UniverDocsTocPlugin and its UI plugin adds a table of contents that is written into a traditional document; InsertTableOfContentsCommand fills it from the headings and UpdateTableOfContentsCommand refreshes it.",
  section: "Docs features",
  tags: ['UniverDocsTocPlugin', 'UniverDocsTocUIPlugin', 'InsertTableOfContentsCommand', 'UpdateTableOfContentsCommand', 'executeCommand'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/table-of-contents-md.md',
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/reference/facade/document-md.md',
    'pages/docs-univer-ai/reference/facade/document-paragraph-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
