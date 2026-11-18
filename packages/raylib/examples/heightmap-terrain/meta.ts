// raylib example: Heightmap terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heightmap terrain',
  summary: 'A Perlin-noise island turned into a mesh with GenMeshHeightmap and painted by a colour-ramp texture computed from the same image, with a translucent tide and a free-flying camera driven by UpdateCameraPro.',
  section: 'Models',
  tags: ['GenImagePerlinNoise', 'GenMeshHeightmap', 'LoadImageColors', 'ImageDrawPixel', 'UpdateCameraPro', 'DrawPlane'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rcamera.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
