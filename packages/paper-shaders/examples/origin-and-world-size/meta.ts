// Paper Shaders example: world size and origin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'World size and origin',
  summary:
    "worldWidth and worldHeight are the graphic's virtual size in CSS pixels before it is fitted; with fit none it keeps that size whatever the box. originX and originY are the reference point that places that world in the box: 0 is the left (top) edge, 1 the right (bottom). Three panes pin the same ring left, centre and right; the card sweeps originY.",
  section: 'Sizing',
  tags: ['u_worldWidth', 'u_worldHeight', 'u_originX', 'u_originY', 'worldWidth', 'originX'],
  docs: [
    'repo/packages/shaders/src/shader-sizing.ts',
    'repo/packages/shaders/src/vertex-shader.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
