// monaco-editor example: Formatting as you type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formatting as you type',
  summary: 'An on-type formatting provider tidies the line when you type a semicolon, switched on with the formatOnType option.',
  section: 'Language providers',
  tags: ['monaco.languages.registerOnTypeFormattingEditProvider', 'autoFormatTriggerCharacters', 'formatOnType'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
