// univer example: Comment threads
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Comment threads",
  summary: "addCommentAsync() puts a comment on a cell, replyAsync() adds to its thread, resolveAsync() resolves it and deleteAsync() removes it. The card plays the whole cycle.",
  section: "Comments and notes",
  tags: ['newTheadComment', 'newRichText', 'addCommentAsync', 'replyAsync', 'resolveAsync', 'deleteAsync', 'getCommentById'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/comments-md.md',
    'pages/docs-univer-ai/reference/facade/thead-comment-builder-md.md',
    'pages/docs-univer-ai/reference/facade/thread-comment-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
