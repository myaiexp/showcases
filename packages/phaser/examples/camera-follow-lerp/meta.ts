// phaser example: Camera Follow With Lerp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera Follow With Lerp',
  summary:
    'startFollow with lerp 0.05 makes the camera trail a roaming sprite smoothly, and setBounds stops it at the edge of a 2400 by 1800 world.',
  section: 'Cameras',
  tags: ['cameras.main.startFollow', 'lerp', 'setBounds', 'setFollowOffset'],
  docs: ['repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
