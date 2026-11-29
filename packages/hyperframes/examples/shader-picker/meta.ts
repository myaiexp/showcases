// hyperframes example: Shader picker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shader picker',
  summary:
    'SHADER_NAMES lists the fourteen registered shaders, which is all a transition picker needs. Choose one and the same two-scene film replays with that name in its transition entry; the shader is the only thing that changes.',
  section: 'Shader transitions',
  tags: ['SHADER_NAMES','HyperShader.init','transitions','shader','picker'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md'
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
