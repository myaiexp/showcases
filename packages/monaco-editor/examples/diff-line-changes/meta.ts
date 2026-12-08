// monaco-editor example: Line changes as data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line changes as data',
  summary: 'onDidUpdateDiff fires when the worker finishes, and getLineChanges returns each hunk as line ranges on both sides; the readout labels them added, removed or changed. Both sides are editable.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'getLineChanges', 'onDidUpdateDiff', 'ILineChange', 'originalEditable'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
