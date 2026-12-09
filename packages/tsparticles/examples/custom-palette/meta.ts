// tsparticles example: A palette of your own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A palette of your own',
  summary:
    'addPalette registers a named palette (background, blend mode and fill colours), and particles.palette applies it, so overlapping discs add up in screen blending.',
  section: 'Customization',
  tags: ['pluginManager.addPalette', 'particles.palette', 'IPalette'],
  docs: ['repo/markdown/Plugins.md', 'repo/markdown/Options/Particles/Palette.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
