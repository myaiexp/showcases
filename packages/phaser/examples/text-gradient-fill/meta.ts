// phaser example: Gradient text fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gradient text fill',
  summary:
    'A Text\'s own 2D context can make a canvas gradient, and setFill takes it as the colour. The gradient is rebuilt as its stops cycle, and the text resolution is raised so it stays sharp when scaled.',
  section: 'Text',
  tags: ['text.context', 'createLinearGradient', 'setFill', 'setResolution'],
  docs: ['repo/skills/text-and-bitmaptext/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
