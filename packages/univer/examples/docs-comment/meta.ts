// univer example: Comments in a document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Comments in a document",
  summary: "The Docs thread-comment preset attaches comments to text: textRange.createCommentAsync(text) anchors a thread to the range and getComments() lists the ones on it. The card adds and clears comments on different words.",
  section: "Docs features",
  tags: ['UniverDocsThreadCommentPreset', 'createCommentAsync', 'getComments', 'listCommentsAsync', 'getTextRange'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/comments-md.md',
    'pages/docs-univer-ai/reference/facade/document-text-range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
