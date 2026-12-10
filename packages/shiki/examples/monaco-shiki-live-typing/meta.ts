// shiki example: Shiki colours following typing in Monaco
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shiki colours following typing in Monaco",
  summary:
    'A Ruby class is written into a Monaco model one character at a time with applyEdits, and the colours settle as each line is re-tokenized. The edits come from code, so it works with no keyboard.',
  section: "@shikijs/monaco",
  tags: ['shikiToMonaco', 'model.applyEdits', 'tokenizeTimeLimit', 'setTokensProvider'],
  docs: [
    'repo/docs/packages/monaco.md',
    'repo/packages/monaco/src/index.ts',
    'repo/packages/monaco/src/tokenizer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
