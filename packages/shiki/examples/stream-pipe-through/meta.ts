// shiki example: Stream of chunks becomes stable lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream of chunks becomes stable lines",
  summary:
    'A fake LLM answer arrives in uneven chunks and is piped through CodeToTokenTransformStream. With the default options only finished lines come out, so the code appears a line at a time and the last line is flushed on close.',
  section: "@shikijs/stream",
  tags: ['CodeToTokenTransformStream', 'pipeThrough', 'ReadableStream', 'ThemedToken'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
