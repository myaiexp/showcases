// monaco-editor example: Models by URI
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Models by URI",
  summary: "monaco.editor.getModels lists every live model and getModel finds one by URI; creating a model does not need an editor.",
  section: "Models & editing",
  tags: ['getModels', 'getModel', 'createModel', 'Uri.parse', 'setModel'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
