// phaser example: Smooth pixel art
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smooth pixel art',
  summary:
    'The same small sprite as the pixel art example, with smoothPixelArt: true. Texels stay blocky but the edges between them are blended, so a rotating sprite no longer shimmers.',
  section: 'Game Setup',
  tags: ['smoothPixelArt', 'antialias', 'textures.createCanvas'],
  docs: ['repo/skills/game-setup-and-config/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
