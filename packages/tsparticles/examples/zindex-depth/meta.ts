// tsparticles example: Depth with zIndex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Depth with zIndex',
  summary:
    'Each particle gets a zIndex from the range. Each rate is an exponent applied to how far back the particle sits, so deeper particles come out smaller, fainter and slower.',
  section: 'Particles',
  tags: ['particles.zIndex', 'zIndex.value', 'zIndex.sizeRate', 'zIndex.opacityRate', 'zIndex.velocityRate'],
  docs: ['repo/markdown/Options/Particles/ZIndex.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
