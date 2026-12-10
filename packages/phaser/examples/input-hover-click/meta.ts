// phaser example: Input: Hover and Click
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input: Hover and Click',
  summary:
    'setInteractive turns shapes into buttons. pointerover tints and scales a button, pointerout restores it, pointerdown flashes it, and a counter on each tracks its clicks. Cards use the ghost pointer.',
  section: 'Input',
  tags: ['setInteractive', 'pointerover', 'pointerout', 'pointerdown', 'useHandCursor'],
  docs: ['repo/skills/input-keyboard-mouse-touch/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
