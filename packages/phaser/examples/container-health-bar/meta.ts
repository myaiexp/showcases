// phaser example: Container: Composite Health Bar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Container: Composite Health Bar',
  summary:
    'A container groups a frame, a bar and a label into one health bar, moves it with the creature, and takes setSize and setInteractive so hovering the whole thing works. Hits tween the bar down.',
  section: 'Groups and Containers',
  tags: ['add.container', 'setSize', 'setInteractive', 'getByName', 'setAlpha'],
  docs: ['repo/skills/groups-and-containers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
