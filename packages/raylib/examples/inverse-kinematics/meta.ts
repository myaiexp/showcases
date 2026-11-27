// raylib example: Inverse kinematics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inverse kinematics',
  summary: "Five sixteen-jointed tentacles rise from the sea floor and reach for the cursor, each solved every frame with FABRIK written in raymath Vector2 calls. A key reveals the backward pass and the reach circles.",
  section: 'raymath',
  tags: ['Vector2Normalize', 'Vector2Subtract', 'Vector2Scale', 'Vector2MoveTowards', 'Vector2Rotate', 'DrawLineEx', 'DrawCircleGradient'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
