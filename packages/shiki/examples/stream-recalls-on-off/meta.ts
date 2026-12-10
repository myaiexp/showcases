// shiki example: Stream tokens with allowRecalls on and off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream tokens with allowRecalls on and off",
  summary:
    'The same chunked stream runs through two transforms, one with allowRecalls off and one with it on. The second shows tokens within the line being typed and removes the ones it later re-colours, with a counter for the recalls.',
  section: "@shikijs/stream",
  tags: ['CodeToTokenTransformStream', 'allowRecalls', 'RecallToken'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
