// pts example: Color Interpolation Spaces
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Interpolation Spaces',
  summary:
    'Two colours are blended in rgb, hsl, lab and oklch with Geom.interpolate and converted back to rgb for drawing, so you can see which space gives the smoothest middle.',
  section: 'Color',
  tags: ['Geom.interpolate', 'Color.rgb', 'Color.hsl', 'Color.lab', 'Color.oklch', 'Color.toMode'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
