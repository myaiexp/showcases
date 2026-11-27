// raylib example: Clockwork
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clockwork',
  summary: 'A brass clock mechanism: a pendulum ticks an escape wheel that drives a train of meshing gears, a crank-slider and a rocker, every part positioned through nested rlPushMatrix, rlTranslatef and rlRotatef calls.',
  section: 'rlgl',
  tags: ['rlPushMatrix', 'rlPopMatrix', 'rlTranslatef', 'rlRotatef', 'rlBegin', 'DrawCube', 'DrawCylinder'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
