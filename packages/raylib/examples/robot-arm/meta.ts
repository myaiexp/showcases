// raylib example: Robot arm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Robot arm',
  summary: 'A four-joint robot arm whose links are chained with MatrixMultiply and drawn from DrawCylinderEx and DrawSphere, with the hand drawn inside its own matrix frame (rlMultMatrixf). Drive each joint by key, or let two-link inverse kinematics play a routine that stacks blocks from one pad to the other.',
  section: 'Models',
  tags: ['MatrixMultiply', 'MatrixRotateZ', 'Vector3Transform', 'DrawCylinderEx', 'DrawSphere', 'rlMultMatrixf', 'MatrixToFloat'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
