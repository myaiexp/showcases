// monaco-editor example: Completions after a dot, resolved lazily
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Completions after a dot, resolved lazily',
  summary: 'A provider with triggerCharacters opens its list when you type a dot and offers the members of what stands before it; documentation arrives through resolveCompletionItem.',
  section: 'Language providers',
  tags: ['triggerCharacters', 'CompletionContext', 'CompletionTriggerKind', 'resolveCompletionItem'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
