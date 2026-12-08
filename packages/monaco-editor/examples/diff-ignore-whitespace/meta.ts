// monaco-editor example: Ignore trim whitespace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ignore trim whitespace',
  summary: 'The modified file re-indents three lines and changes one call. With ignoreTrimWhitespace on (the default) only the real change shows; off, the re-indented lines count too.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'ignoreTrimWhitespace', 'onDidUpdateDiff', 'getLineChanges'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
