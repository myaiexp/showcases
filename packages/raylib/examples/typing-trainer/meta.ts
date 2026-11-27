// raylib example: Typing trainer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typing trainer',
  summary: 'A timed typing test: random words, live words-per-minute and accuracy, mistakes marked in red with the expected letter, a results graph at the end. GetCharPressed and key repeat drive the input; the card plays a typist with realistic timing and the odd slip.',
  section: 'Text',
  tags: ['GetCharPressed', 'IsKeyPressed', 'DrawTextCodepoint', 'DrawRectangleRounded', 'GetRandomValue', 'TextFormat', 'DrawLineEx'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
