// phaser example: RenderTexture Motion Trail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RenderTexture Motion Trail',
  summary:
    'Each frame a translucent black fill fades the old picture and a new stamp is added, so orbiting balls leave smooth comet tails. preserve(true) keeps the same commands for every render.',
  section: 'Render Textures',
  tags: ['fill', 'stamp', 'preserve', 'setRenderMode', 'render'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
