// raylib example: Laser and mirrors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Laser and mirrors',
  summary: "Turn the mirrors so a single laser bounces through them and lights every target. The beam is traced with ray-segment intersections in Vector2 cross products and bent with Vector2Reflect, and each level is built backwards from a solved layout.",
  section: 'raymath',
  tags: ['Vector2Reflect', 'Vector2CrossProduct', 'Vector2Rotate', 'Vector2Angle', 'CheckCollisionCircleLine', 'BLEND_ADDITIVE', 'Wrap'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
