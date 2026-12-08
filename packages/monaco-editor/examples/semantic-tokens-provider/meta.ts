// monaco-editor example: Semantic tokens and theme rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Semantic tokens and theme rules',
  summary: 'A semantic tokens provider with a legend colours classes, functions and variables in a language with no tokenizer, styled by theme rules; a toggle switches it off.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDocumentSemanticTokensProvider', 'SemanticTokensLegend', 'semanticHighlighting.enabled', 'defineTheme'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
