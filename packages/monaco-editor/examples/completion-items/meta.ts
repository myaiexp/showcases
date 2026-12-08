// monaco-editor example: Completion items with kinds and docs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Completion items with kinds and docs',
  summary: 'A completion provider offers pantry words, each with its own kind icon, detail and documentation, replacing the word being typed.',
  section: 'Language providers',
  tags: ['monaco.languages.registerCompletionItemProvider', 'CompletionItem', 'CompletionItemKind', 'getWordUntilPosition', 'editor.action.triggerSuggest'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
