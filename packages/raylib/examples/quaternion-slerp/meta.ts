// raylib example: Quaternion slerp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quaternion slerp',
  summary: "A plane turns through four keyframe orientations twice at once: left by QuaternionSlerp, right by lerping Euler angles. Drag to rewrite a keyframe and watch the nose paths and turn-rate graphs part ways.",
  section: 'raymath',
  tags: ['QuaternionSlerp', 'QuaternionFromAxisAngle', 'QuaternionToEuler', 'QuaternionToMatrix', 'Vector3RotateByQuaternion', 'rlMultMatrixf'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
