// niivue example: Mesh Shaders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Shaders',
  summary:
    'meshShaderNames lists the built-in lighting shaders (Phong, Matte, Toon, Outline, Matcap, Rim and more) and setMeshShader switches a mesh between them.',
  section: 'Meshes',
  tags: ['meshShaderNames', 'setMeshShader', 'meshShaderIndex'],
  docs: [
    'repo/packages/docs/docs/mesh.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
