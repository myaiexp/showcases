// melonjs example: Sorting a Container on y for top-down depth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sorting a Container on y for top-down depth',
  summary:
    'With sortOn set to y, whatever stands lower on screen draws over what is above it, so a walker passes in front of and behind a post. The select returns the world to z order, where it does not.',
  section: 'Renderables',
  tags: ['Container.sortOn', 'sortOffset', 'anchorPoint', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
