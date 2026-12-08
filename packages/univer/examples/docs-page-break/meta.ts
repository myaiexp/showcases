// univer example: Page break
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Page break",
  summary: "A \\f character in the text is a page break: insertText(index, '\\f') starts a new page. The card adds and removes one between two paragraphs of a small-paged traditional document.",
  section: "Docs",
  tags: ['insertText', 'deleteRange', 'DocumentFlavor.TRADITIONAL'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
