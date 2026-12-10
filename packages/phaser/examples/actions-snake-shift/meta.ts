// phaser example: ShiftPosition snake
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ShiftPosition snake',
  summary:
    'ShiftPosition moves the head of an array to a point and gives every other item the position of the one before it, which is a snake. The head follows a Lissajous curve and Spread fades and shrinks the tail.',
  section: 'Actions',
  tags: ['Actions.ShiftPosition', 'SetScale', 'SetAlpha', 'Spread'],
  docs: ['repo/skills/actions-and-utilities/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
