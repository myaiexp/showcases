// raylib example: Bumper arena
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bumper arena',
  summary: 'Five bumper cars in a walled 3D arena: sphere, box-sphere and box-box collision tests (CheckCollisionSpheres, CheckCollisionBoxSphere, CheckCollisionBoxes) drive a small bounce-and-grip physics model. Drive with the keys against four chasing AI cars; boost pads and kicker posts included.',
  section: 'Models',
  tags: ['CheckCollisionSpheres', 'CheckCollisionBoxSphere', 'CheckCollisionBoxes', 'DrawCylinderEx', 'rlPushMatrix', 'DrawCubeV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
