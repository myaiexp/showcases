// raylib example: Text field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text field',
  summary: 'A single-line and a multi-line input built from nothing but keyboard polling: GetCharPressed for typing, hand-rolled key repeat, a blinking caret, drag selection, word wrap measured with MeasureTextEx, and live counts. The card types by itself.',
  section: 'Text',
  tags: ['GetCharPressed', 'IsKeyDown', 'IsKeyPressed', 'MeasureTextEx', 'DrawTextEx', 'GetMousePosition', 'TextSubtext'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
