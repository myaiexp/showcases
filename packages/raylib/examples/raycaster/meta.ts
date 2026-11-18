// raylib example: Raycaster
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Raycaster',
  summary: 'A grid maze rendered in pseudo-3D by marching one ray per column and drawing each wall slice with DrawTexturePro from a brick and stone atlas painted in code, with distance shading, torch flicker and a minimap. The card walks the maze on its own.',
  section: 'Textures',
  tags: ['DrawTexturePro', 'GenImageColor', 'ImageDrawRectangle', 'DrawRectangleGradientV', 'DrawTriangle', 'LoadTextureFromImage'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
