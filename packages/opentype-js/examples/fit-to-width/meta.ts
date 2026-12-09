// opentype-js example: Fit to width
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fit to width',
  summary:
    'A font size computed from Font.getAdvanceWidth(text, 1) so each line fills a box exactly; the slider changes the box.',
  section: 'Font',
  tags: ['Font.getAdvanceWidth', 'Font.getPath', 'fontSize'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
