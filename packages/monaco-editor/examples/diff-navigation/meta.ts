// monaco-editor example: Jump between changes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Jump between changes',
  summary: 'An 80-line file with three edits far apart: revealFirstDiff scrolls to the first, and goToDiff(\'next\') and (\'previous\') move the cursor from change to change.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'goToDiff', 'revealFirstDiff', 'getModifiedEditor', 'onDidChangeCursorPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
