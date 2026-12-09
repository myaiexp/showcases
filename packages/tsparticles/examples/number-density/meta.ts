// tsparticles example: Particle density by area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle density by area',
  summary:
    'With density enabled, number.value is the count for a reference box of density.width by density.height, and larger canvases get proportionally more.',
  section: 'Particles',
  tags: ['particles.number', 'number.density', 'number.density.width', 'number.density.height'],
  docs: ['repo/markdown/Options/Particles/Number.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
