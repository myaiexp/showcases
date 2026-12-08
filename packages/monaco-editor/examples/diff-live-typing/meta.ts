// monaco-editor example: Edit the modified side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Edit the modified side',
  summary: 'getModifiedEditor returns an ordinary code editor, so typing into the right-hand side adds lines and changes words while the diff highlighting follows each keystroke.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'getModifiedEditor', 'onDidUpdateDiff', 'maxComputationTime', 'setSelection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
