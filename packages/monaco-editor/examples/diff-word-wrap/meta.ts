// monaco-editor example: Word wrap in a diff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word wrap in a diff',
  summary: 'Two long paragraphs that differ by a few words: diffWordWrap \'on\' wraps them inside each side so the changed words stay in view; \'off\' leaves them on one scrolling line.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'diffWordWrap', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
