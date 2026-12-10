// phaser example: Dynamic bitmap text wave
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic bitmap text wave',
  summary:
    'DynamicBitmapText runs a callback for every character on every frame, so each glyph can move, rotate, scale and tint on its own. Here a banner waves, and below it a cropped window scrolls a long line.',
  section: 'Text',
  tags: ['add.dynamicBitmapText', 'setDisplayCallback', 'setScrollX', 'setSize'],
  docs: ['repo/skills/text-and-bitmaptext/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
