// phaser example: Input: Pixel Perfect Hit Testing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Pixel Perfect Hit Testing',
  summary:
    'A ring drawn with a transparent hole is made interactive with pixelPerfect, so hovering the hole does not count while the ring itself does. A second ring with the default box hit area reacts everywhere.',
  section: 'Input',
  tags: ['setInteractive', 'pixelPerfect', 'alphaTolerance', 'makePixelPerfect'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
