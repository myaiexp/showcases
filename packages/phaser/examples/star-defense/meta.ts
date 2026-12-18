// phaser example: Star Defense
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Star Defense',
  summary:
    'A ship holds off falling raiders. Bullets and raiders come from Arcade physics group pools (get, enableBody, disableBody), group-against-group overlaps score hits, and particles, shake and flash sell the impact.',
  section: 'Highlights',
  tags: ['physics.add.group', 'get', 'enableBody', 'disableBody', 'physics.add.overlap', 'getMatching', 'createCursorKeys', 'tileSprite', 'cameras.main.shake', 'cameras.main.flash'],
  docs: [
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/groups-and-containers/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/cameras/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
