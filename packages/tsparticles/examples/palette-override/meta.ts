// tsparticles example: A palette with one field overridden
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A palette with one field overridden',
  summary:
    'A palette only supplies defaults. Here the nebula palette is loaded and then the fill is replaced by a single pink, to show that your own options take precedence.',
  section: 'Palettes',
  tags: ['palette', 'particles.paint.fill', 'palette precedence'],
  docs: ['repo/markdown/Options/Particles/Palette.md', 'repo/palettes/space/nebula/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
