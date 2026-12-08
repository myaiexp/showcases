// monaco-editor example: onEnterRules and indentation rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'onEnterRules and indentation rules',
  summary: 'Enter after a begin line indents the next one, and typing end on its own line moves it back, through onEnterRules and indentationRules.',
  section: 'Monarch',
  tags: ['setLanguageConfiguration', 'onEnterRules', 'IndentAction', 'indentationRules', 'autoIndent'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
