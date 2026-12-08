// monaco-editor example: Hide unchanged regions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hide unchanged regions',
  summary: 'A 120-line file with two edited lines: hideUnchangedRegions folds the shared stretches into bars you can expand, keeping a set number of context lines around each change.',
  section: 'Diff editor',
  tags: ['renderSideBySideInlineBreakpoint', 'hideUnchangedRegions', 'contextLineCount', 'minimumLineCount', 'revealLineCount'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
