// monaco-editor example: A language from scratch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A language from scratch',
  summary: 'A to-do list language built in one example: languages.register and a Monarch tokenizer colour headings, contexts, dates and priorities in its own theme, and providers add @-completions, a task snippet, due-date hovers, code lenses that count tasks per section and markers for impossible dates.',
  section: 'Highlights',
  tags: ['languages.register', 'setMonarchTokensProvider', 'setLanguageConfiguration', 'defineTheme', 'registerCompletionItemProvider', 'registerHoverProvider', 'registerCodeLensProvider', 'setModelMarkers', 'CompletionItemInsertTextRule.InsertAsSnippet'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
