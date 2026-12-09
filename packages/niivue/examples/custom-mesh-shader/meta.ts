// niivue example: Custom Mesh Shader
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Mesh Shader',
  summary:
    'setCustomMeshShader compiles your own GLSL fragment shader for meshes. It receives vClr (vertex colour), vN (normal) and opacity; this one bands the surface by its normal.',
  section: 'Meshes',
  tags: ['setCustomMeshShader', 'setMeshShader', 'meshShaderNames'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
