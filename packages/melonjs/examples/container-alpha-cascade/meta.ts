// melonjs example: Opacity cascades down a Container; setChildsProperty assigns it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Opacity cascades down a Container; setChildsProperty assigns it',
  summary:
    'Fading a Container multiplies into every child at draw time and leaves their own values alone. setChildsProperty rewrites each child\'s alpha, which is a different operation.',
  section: 'Renderables',
  tags: ['Container.alpha', 'Container.setChildsProperty', 'Renderable.alpha'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
