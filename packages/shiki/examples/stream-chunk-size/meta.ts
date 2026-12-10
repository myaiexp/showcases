// shiki example: Stream recalls against chunk size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream recalls against chunk size",
  summary:
    'A slider sets how many characters each chunk carries, and counters show chunks, tokens sent and tokens recalled. Single characters cause many recalls; whole lines almost none.',
  section: "@shikijs/stream",
  tags: ['allowRecalls', 'RecallToken', 'CodeToTokenTransformStream', 'TransformStream'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
