// shiki example: ShikiStreamTokenizer enqueue and close
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "ShikiStreamTokenizer enqueue and close",
  summary:
    'ShikiStreamTokenizer is fed six chunks by hand, and each enqueue reports how many tokens to recall, which are stable and which are unstable. Unstable tokens are dimmed until a newline settles them, and close() releases the last line.',
  section: "@shikijs/stream",
  tags: ['ShikiStreamTokenizer', 'enqueue', 'close', 'clear', 'tokensStable'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
