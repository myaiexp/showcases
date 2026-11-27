// raylib example: Maze explorer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Maze explorer',
  summary: 'A maze carved in code into an Image, meshed by GenMeshCubicmap with a generated brick atlas and a lantern-fog shader, walked in first person with wall collision and a minimap; the card walks the solution.',
  section: 'Models',
  tags: ['GenMeshCubicmap', 'GenImageColor', 'ImageDrawRectangle', 'ImageColorReplace', 'LoadShader', 'DrawTextureEx'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
