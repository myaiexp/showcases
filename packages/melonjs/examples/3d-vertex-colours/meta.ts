// melonjs example: Vertex Colours on a Terrain Mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vertex Colours on a Terrain Mesh',
  summary:
    'A lit terrain Mesh built from a heightmap, coloured per vertex with setVertexColor so the tint varies across one mesh: low ground green, ridges pale. mesh.tint colours the whole object, vertex colours colour inside it.',
  section: '3D',
  tags: ['setVertexColor', 'vertexCount', 'originalVertices', 'Mesh', 'Color', 'needsUpdate', 'setTint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
