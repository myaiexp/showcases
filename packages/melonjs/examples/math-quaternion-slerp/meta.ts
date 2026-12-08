// melonjs example: Quaternion: slerp between two orientations of a wireframe cube
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quaternion: slerp between two orientations of a wireframe cube',
  summary:
    'A cube\'s corners are turned in place by a Quaternion that slerps between two orientations built with rotate, and projected flat for drawing. Re-using one quaternion needs identity() first, since rotate adds to the turn.',
  section: 'Math',
  tags: ['Quaternion.rotate', 'Quaternion.slerp', 'Quaternion.apply', 'Quaternion.identity', 'Vector3d'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
