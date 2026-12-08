// monaco-editor example: executeEdits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "executeEdits",
  summary: "editor.executeEdits applies a list of range edits as one undoable step and can set the selection afterwards.",
  section: "Models & editing",
  tags: ['executeEdits', 'IIdentifiedSingleEditOperation', 'undo', 'getSelection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
