// monaco-editor example: Code review
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code review',
  summary: 'A Python change under review: the diff editor hides unchanged lines, each comment thread is a view zone opened up between the lines it talks about, and a glyph-margin decoration marks the line with the comment as its hover.',
  section: 'Highlights',
  tags: ['createDiffEditor', 'hideUnchangedRegions', 'changeViewZones', 'IViewZone', 'glyphMarginClassName', 'glyphMarginHoverMessage', 'createDecorationsCollection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
