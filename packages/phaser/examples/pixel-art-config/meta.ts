// phaser example: Pixel art config
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel art config',
  summary:
    'A 160 by 120 game with pixelArt: true. The flag turns antialiasing off and rounds positions, so an 11 by 8 sprite scaled up and spun stays blocky.',
  section: 'Game Setup',
  tags: ['pixelArt', 'antialias', 'roundPixels', 'textures.createCanvas'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
