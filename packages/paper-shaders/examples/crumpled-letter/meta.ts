// Paper Shaders example: a note on shader-made crumpled paper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crumpled letter',
  summary:
    'Paper texture used as a surface, not a filter: with u_isImage false it draws a sheet of paper on its own, with fibres, roughness, folds, crumples and water drops. Ink-blue text multiplied on top looks written on it. Each seed is a different sheet; the card shuffles them.',
  section: 'Highlights',
  tags: ['paperTextureFragmentShader', 'emptyPixel', 'u_isImage', 'u_seed', 'u_crumples', 'u_folds', 'u_drops'],
  docs: [
    'repo/packages/shaders/src/shaders/paper-texture.ts',
    'repo/packages/shaders-react/src/shaders/paper-texture.tsx',
    'repo/docs/src/shader-defs/paper-texture-def.ts',
    'repo/packages/shaders/src/empty-pixel.ts',
    'repo/packages/shaders-react/src/shader-mount.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
