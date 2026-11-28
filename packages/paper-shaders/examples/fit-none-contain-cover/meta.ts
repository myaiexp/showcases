// Paper Shaders example: the three fit modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "fit: none, contain, cover",
  summary:
    "How the graphic's virtual world (worldWidth × worldHeight, here a square holding the smoke ring) meets the canvas. none draws the world at its own CSS size, contain scales it to fit inside the box, cover scales it until it fills the box and crops. The panes are tall, so contain letterboxes and cover crops the sides.",
  section: 'Sizing',
  tags: ['u_fit', 'ShaderFitOptions', 'fit', 'u_worldWidth', 'u_worldHeight', 'smokeRingFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-sizing.ts',
    'repo/packages/shaders/src/vertex-shader.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
