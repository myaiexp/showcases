// monaco-editor example: Inline completions as ghost text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inline completions as ghost text',
  summary: 'An inline completions provider offers the rest of a known phrase as grey ghost text that a commit command accepts.',
  section: 'Language providers',
  tags: ['monaco.languages.registerInlineCompletionsProvider', 'InlineCompletions', 'inlineSuggest', 'editor.action.inlineSuggest.commit'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
