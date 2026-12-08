// univer example: Delete a range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Delete a range",
  summary: "deleteRange({ startOffset, endOffset }) removes text by offsets, and the paragraphs, runs and layout follow. The card deletes words from the end of a sentence and types them back.",
  section: "Docs",
  tags: ['deleteRange', 'insertText', 'IFDocumentTextRange'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/reference/facade/document-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
