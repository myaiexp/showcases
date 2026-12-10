// shiki example: Grammar state from a hast tree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grammar state from a hast tree',
  summary:
    'getLastGrammarState can take the hast root that codeToHast returned instead of code, reading the state Shiki stored while highlighting, so nothing is highlighted twice. The state at the end of an unfinished template string carries the next chunk on inside it.',
  section: 'Grammar State',
  tags: ['getLastGrammarState', 'codeToHast', 'grammarState', 'hast'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/themes.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
