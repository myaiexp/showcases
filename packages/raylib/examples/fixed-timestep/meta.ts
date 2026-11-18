// raylib example: Fixed timestep
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fixed timestep',
  summary: 'The same bouncing balls run twice under lumpy frame times: once in fixed steps from an accumulator with render interpolation, once with dt equal to the frame time. Timelines show frames against steps.',
  section: 'Core',
  tags: ['GetFrameTime', 'GetTime', 'SetRandomSeed', 'GetRandomValue', 'Vector2Lerp', 'DrawCircleV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
