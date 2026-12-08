// monaco-editor example: Configuration change event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Configuration change event",
  summary: "onDidChangeConfiguration says which options changed after updateOptions, so code can react to one EditorOption.",
  section: "Events",
  tags: ['onDidChangeConfiguration', 'hasChanged', 'EditorOption', 'IConfigurationChangedEvent', 'getOption'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
