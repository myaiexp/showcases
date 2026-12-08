// textmode-js example: Light falloff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Light falloff',
  summary:
    'A point light slides in front of a wall of + cells. lightFalloff() takes the constant, linear and quadratic terms of the attenuation formula; sliders change the last two, narrowing or widening the pool of light.',
  section: 'Lighting',
  tags: ['lightFalloff', 'pointLight', 'ambientLight', 'rect'],
  docs: ['repo/docs/lighting.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
