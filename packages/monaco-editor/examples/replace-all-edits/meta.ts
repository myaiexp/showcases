// monaco-editor example: Replace all with applyEdits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Replace all with applyEdits",
  summary: "model.applyEdits replaces every findMatches hit in one call without touching the undo stack, and computeUndoEdits returns the edits that revert it.",
  section: "Models & editing",
  tags: ['applyEdits', 'findMatches', 'computeUndoEdits', 'IValidEditOperation'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
