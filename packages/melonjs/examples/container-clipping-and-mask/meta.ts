// melonjs example: Clipping a Container and masking a Renderable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clipping a Container and masking a Renderable',
  summary:
    'A sized Container with clipping crops its children to its rectangle, and a renderable\'s mask shape crops one object. A Container without a size of its own would not clip.',
  section: 'Renderables',
  tags: ['Container.clipping', 'Container.clipContains', 'Renderable.mask', 'Ellipse', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
