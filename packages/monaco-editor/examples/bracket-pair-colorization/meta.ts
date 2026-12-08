// monaco-editor example: Bracket pair colorization and guides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Bracket pair colorization and guides",
  summary: "bracketPairColorization colours matching brackets by nesting depth, and guides adds bracket-pair and indent guides.",
  section: "Editor options",
  tags: ['bracketPairColorization', 'guides', 'independentColorPoolPerBracketType', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
