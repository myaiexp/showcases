// phaser example: Input: Mouse Wheel Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Mouse Wheel Zoom',
  summary:
    'The scene wheel event zooms the main camera around the middle of the picture. Cards zoom in and out on a timer instead.',
  section: 'Input',
  tags: ['input.on wheel', 'deltaY', 'cameras.main.setZoom'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
