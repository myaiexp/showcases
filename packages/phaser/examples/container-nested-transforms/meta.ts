// phaser example: Container: Nested Transforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Container: Nested Transforms',
  summary:
    'A sun container holds planet containers, which hold moons. Rotating each container turns everything inside it, so three levels of nesting give orbits within orbits from three simple spin tweens.',
  section: 'Groups and Containers',
  tags: ['add.container', 'nested', 'rotation', 'add', 'getBounds'],
  docs: ['repo/skills/groups-and-containers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
