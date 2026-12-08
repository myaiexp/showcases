// monaco-editor example: Rename with a refusal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rename with a refusal',
  summary: 'A rename provider resolves what F2 may rename, refuses keywords with a reason, and edits every occurrence of the chosen name.',
  section: 'Language providers',
  tags: ['monaco.languages.registerRenameProvider', 'resolveRenameLocation', 'provideRenameEdits', 'WorkspaceEdit', 'editor.action.rename'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
