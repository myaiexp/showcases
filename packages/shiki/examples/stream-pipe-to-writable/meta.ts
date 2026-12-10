// shiki example: Stream consumed with pipeTo and a WritableStream
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream consumed with pipeTo and a WritableStream",
  summary:
    'The token stream is drained with pipeTo into a WritableStream, and a readout follows its start, write and close callbacks. Replaying aborts the pipe through its signal, which cancels the source and calls the sink\'s abort.',
  section: "@shikijs/stream",
  tags: ['pipeTo', 'WritableStream', 'AbortSignal', 'CodeToTokenTransformStream'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
