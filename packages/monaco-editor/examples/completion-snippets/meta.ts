// monaco-editor example: Snippet completions with tab stops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snippet completions with tab stops',
  summary: 'Completions whose insertText is a snippet: placeholders with defaults, a choice list and a final cursor stop, walked with Tab.',
  section: 'Language providers',
  tags: ['monaco.languages.registerCompletionItemProvider', 'CompletionItemInsertTextRule', 'InsertAsSnippet', 'CompletionItemKind.Snippet'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
