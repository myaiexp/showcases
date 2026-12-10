// phaser example: Retro bitmap font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Retro bitmap font',
  summary:
    'A bitmap font made without any file: a canvas holds a grid of characters, RetroFont.Parse turns it into font data, and add.bitmapText draws from it with centred alignment, a drop shadow and a changing size.',
  section: 'Text',
  tags: ['RetroFont.Parse', 'RetroFont.TEXT_SET1', 'cache.bitmapFont', 'add.bitmapText', 'setDropShadow', 'setCenterAlign'],
  docs: ['repo/skills/text-and-bitmaptext/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
