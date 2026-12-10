// shiki example: Stream handling a RecallToken
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream handling a RecallToken",
  summary:
    'An answer with a string and a comment streams in with allowRecalls on, and a feed shows each token and recall the receiver sees. Recalled tokens flash red before they are dropped, which is the handling the docs prescribe.',
  section: "@shikijs/stream",
  tags: ['RecallToken', 'allowRecalls', 'WritableStream', 'CodeToTokenTransformStream'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
