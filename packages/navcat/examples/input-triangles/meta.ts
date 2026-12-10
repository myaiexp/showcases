// navcat example: Input triangles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input triangles',
  summary:
    'Step 0 of the generation pipeline: the level\'s meshes become flat position and index arrays, drawn as a wireframe, and BuildContext.create makes the object that logs every later step.',
  section: 'Generation Pipeline',
  tags: ['BuildContext', 'getPositionsAndIndices', 'positions', 'indices'],
  docs: ['repo/README.md', 'repo/src/generate/build-context.ts', 'repo/three/get-positions-and-indices.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
