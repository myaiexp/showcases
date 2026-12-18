// phaser example: Light Painting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Light Painting',
  summary:
    'Three pens trace spirograph curves into a RenderTexture that is never cleared: each frame a translucent black fill fades the old strokes, and additive stamps lay down new light.',
  section: 'Highlights',
  tags: ['add.renderTexture', 'stamp', 'fill', 'render', 'clear', 'BlendModes.ADD', 'activePointer'],
  docs: ['repo/skills/render-textures/SKILL.md', 'repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
