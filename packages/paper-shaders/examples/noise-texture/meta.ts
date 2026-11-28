// Paper Shaders example: the bundled noise texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The shared noise texture',
  summary:
    'Ten shaders read randomness from a texture instead of computing it: getShaderNoiseTexture() returns an <img> of the package\'s 128×128 noise PNG, embedded as a data: URL, so it needs no network. Left, the tile itself (its colour channels hold separate noise); right, the warp shader that samples it.',
  section: 'Colors & utilities',
  tags: ['getShaderNoiseTexture', 'u_noiseTexture', 'sampler2D', 'warpFragmentShader'],
  docs: [
    'repo/packages/shaders/src/get-shader-noise-texture.ts',
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
