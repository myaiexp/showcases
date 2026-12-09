// opentype-js example: Draw by hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draw by hand',
  summary:
    'A Path built with moveTo, lineTo, quadTo, curveTo and close, then drawn: the five commands behind every outline, with a bulge you can move.',
  section: 'Path Commands',
  tags: ['Path.moveTo', 'Path.lineTo', 'Path.quadTo', 'Path.curveTo', 'Path.close'],
  docs: ['repo/README.md', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
