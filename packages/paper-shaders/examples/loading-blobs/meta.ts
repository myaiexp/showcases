// Paper Shaders example: metaballs as a loading indicator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loading blobs',
  summary:
    'Metaballs as a progress indicator. The shader moves up to 20 gooey balls around the centre by itself; the example only maps progress to two uniforms each frame, count (balls merge away as it falls, fractional counts fade the last one) and size, and resets at 100%.',
  section: 'Highlights',
  tags: ['metaballsFragmentShader', 'u_count', 'u_size', 'setUniforms', 'loader'],
  docs: [
    'repo/packages/shaders/src/shaders/metaballs.ts',
    'repo/packages/shaders-react/src/shaders/metaballs.tsx',
    'repo/docs/src/shader-defs/metaballs-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
