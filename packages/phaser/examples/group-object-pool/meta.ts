// phaser example: Group: Object Pool With maxSize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group: Object Pool With maxSize',
  summary:
    'A group with maxSize 25 recycles its sprites: get returns an inactive one, killAndHide returns it to the pool, and countActive and getTotalFree show the pool at work as sparks rise and expire.',
  section: 'Groups and Containers',
  tags: ['group.get', 'maxSize', 'killAndHide', 'countActive', 'getTotalFree', 'getTotalUsed'],
  docs: ['repo/skills/groups-and-containers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
