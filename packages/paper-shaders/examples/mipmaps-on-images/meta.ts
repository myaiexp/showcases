// Paper Shaders example: mipmaps for minified image uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mipmaps for image uniforms',
  summary:
    'The last constructor argument names the image uniforms that get mipmaps. A 1024px checkerboard squeezed into a few hundred pixels aliases into moiré on the left, sampled from full-resolution texels; on the right the mipmapped copy averages each cell cleanly. The React components pass [\'u_image\'] for their image filters.',
  section: 'ShaderMount',
  tags: ['mipmaps', 'u_image', 'generateMipmap', 'waterFragmentShader', 'u_scale'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/packages/shaders/src/shaders/water.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
