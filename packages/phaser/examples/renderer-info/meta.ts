// phaser example: Renderer info
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Renderer info',
  summary:
    'Reads what the config resolved to: the renderer type constant, the drawing buffer size, the context\'s version and the canvas size. Phaser.WEBGL forces the WebGL renderer with no fallback.',
  section: 'Game Setup',
  tags: ['game.renderer', 'config.renderType', 'Phaser.WEBGL', 'renderer.gl'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
