// phaser example: Follower control and path swap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Follower control and path swap',
  summary:
    'One PathFollower is steered through pauseFollow, resumeFollow, setPath with a new path, and rotationOffset. Two paths, a loop and a zigzag, are swapped under the same ship.',
  section: 'Curves and Paths',
  tags: ['pauseFollow', 'resumeFollow', 'stopFollow', 'setPath', 'rotationOffset', 'pathVector', 'isFollowing'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
