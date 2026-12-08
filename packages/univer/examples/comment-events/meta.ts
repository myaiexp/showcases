// univer example: Comment events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Comment events",
  summary: "CommentAdded, CommentUpdated, CommentResolved and CommentDeleted fire after each change, and the Before events can cancel it. The readout logs them as the card updates a comment.",
  section: "Comments and notes",
  tags: ['addEvent', 'CommentAdded', 'CommentUpdated', 'CommentResolved', 'CommentDeleted', 'updateAsync', 'getComments', 'clearComments'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/comments-md.md',
    'pages/docs-univer-ai/reference/facade/thread-comment-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
