// tsparticles example: Fading in and out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fading in and out',
  summary:
    "With animation enabled the opacity moves between the range's ends at the given speed. sync false and startValue random keep the particles out of step.",
  section: 'Particles',
  tags: [
    'opacity.animation.enable',
    'opacity.animation.speed',
    'opacity.animation.startValue',
    'opacity.animation.sync',
  ],
  docs: ['repo/markdown/Options/Particles/Opacity.md', 'repo/updaters/opacity/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
