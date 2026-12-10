// shiki example: Stream restarted in another language and theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stream restarted in another language and theme",
  summary:
    'Four code blocks stream in one after another, each with its own language and theme, through one shared highlighter. The lang and theme are options of every new transform stream.',
  section: "@shikijs/stream",
  tags: ['CodeToTokenTransformStream', 'lang', 'theme', 'allowRecalls'],
  docs: [
    'repo/docs/packages/stream.md',
    'repo/packages/stream/src/stream.ts',
    'repo/packages/stream/src/tokenizer.ts',
    'repo/packages/stream/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
