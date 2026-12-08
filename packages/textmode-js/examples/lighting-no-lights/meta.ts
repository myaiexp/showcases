// textmode-js example: Lit and unlit in one frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lit and unlit in one frame',
  summary:
    'Two identical spheres sit side by side. The left one is drawn while an ambient and a moving point light are active, the right one after noLights(), so it stays flat and bright. A switch removes the lights from the left sphere too.',
  section: 'Lighting',
  tags: ['noLights', 'ambientLight', 'pointLight', 'sphere'],
  docs: ['repo/docs/lighting.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
