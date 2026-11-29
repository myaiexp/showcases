// charming example: cssFont: a font string from options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'cssFont: a font string from options',
  summary:
    'cm.cssFont builds the CSS font shorthand that context.font expects from named options, with defaults for any that are missing. Six option sets are drawn in turn, each showing the exact string cssFont returned.',
  section: 'Canvas',
  tags: ['cm.cssFont', 'fontStyle', 'fontWeight', 'fontSize', 'fontFamily', 'font'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
