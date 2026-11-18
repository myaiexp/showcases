// raylib example: Target range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Target range',
  summary: 'A first-person shooting gallery: pop-up targets, friends you must not hit, clay discs in ballistic arcs and a sliding rail target, aimed by mouse through GetScreenToWorldRay and resolved with GetRayCollisionSphere. Combos, ammo, reloads and tracers; the card plays itself.',
  section: 'Models',
  tags: ['GetScreenToWorldRay', 'GetRayCollisionSphere', 'UpdateCameraPro', 'GetWorldToScreen', 'DrawCylinderEx', 'DrawLine3D', 'HideCursor'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rcamera.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
