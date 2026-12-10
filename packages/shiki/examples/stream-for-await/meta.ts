// shiki example: Stream consumed with for await
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream consumed with for await",
  summary:
    'Tokens are read with a for await loop over the transform\'s output stream, and each one becomes a chip showing its text in its own colour. Shows that the stream is a plain async iterable.',
  section: "@shikijs/stream",
  tags: ['for await', 'ReadableStream', 'ThemedToken', 'CodeToTokenTransformStream'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
