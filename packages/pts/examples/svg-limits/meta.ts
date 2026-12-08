// pts example: SVG Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SVG Limits',
  summary:
    'The same clip() call is made on a canvas pane and an svg pane. The canvas clips its stripes to a circle; the svg warns once, ignores the clip and lets them spill.',
  section: 'SVG',
  tags: ['form.clip', 'SVGSpace', 'CanvasSpace'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md', 'repo/src/Svg.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
