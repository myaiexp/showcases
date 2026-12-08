// tegaki example: Japanese Kana and Kanji
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Japanese Kana and Kanji',
  summary:
    'The Klee One bundle carries hiragana, katakana and the first two school grades of kanji, with stroke order for each; a select switches between a kana line, a kanji line and a mixed sentence.',
  section: 'Shaping and scripts',
  tags: ['klee-one', 'Japanese', 'hiragana', 'katakana', 'kanji'],
  docs: [
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
