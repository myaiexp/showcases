// phaser example: Typewriter text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typewriter text',
  summary:
    'A timer feeds a Text one character at a time through setText, and appendText adds whole lines. When the box is full the text starts over, using setMaxLines to cap what is shown.',
  section: 'Text',
  tags: ['setText', 'appendText', 'setMaxLines', 'time.addEvent'],
  docs: ['repo/skills/text-and-bitmaptext/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
