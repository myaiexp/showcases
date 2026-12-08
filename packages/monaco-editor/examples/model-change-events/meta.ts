// monaco-editor example: Model and language events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Model and language events",
  summary: "onDidChangeModel fires when setModel swaps the model and onDidChangeModelLanguage when its language changes.",
  section: "Events",
  tags: ['onDidChangeModel', 'onDidChangeModelLanguage', 'setModel', 'setModelLanguage', 'IModelChangedEvent'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
