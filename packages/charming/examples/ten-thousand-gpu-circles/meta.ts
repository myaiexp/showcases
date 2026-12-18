// charming example: Ten thousand GPU circles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ten thousand GPU circles',
  summary:
    'Ten thousand outlined circles on a breathing ring, redrawn every frame. The data is just angles; position, radius and stroke colour are cm.glsl functions the GPU evaluates per circle, the time is an interpolated uniform, and the WebGL renderer draws all of them in one instanced call with additive blending.',
  section: 'Highlights',
  tags: ['cm.webgl', 'cm.glsl', 'cm.circle', 'position', 'strokeOpacity', 'cm.clear', 'flow.data'],
  docs: ['repo/docs/webgl.md', 'repo/docs/index.md', 'repo/docs/why-charming.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
