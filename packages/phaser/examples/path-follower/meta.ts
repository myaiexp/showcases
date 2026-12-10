// phaser example: Path and PathFollower
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path and PathFollower',
  summary:
    'A Path joins lines, splines, Béziers and an elliptical arc into one track, drawn with path.draw. Followers ride it with startFollow, turning to face the direction of travel and easing differently.',
  section: 'Curves and Paths',
  tags: ['add.path', 'lineTo', 'splineTo', 'cubicBezierTo', 'ellipseTo', 'add.follower', 'startFollow', 'rotateToPath'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
