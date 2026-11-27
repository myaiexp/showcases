// raylib example: Syntax highlighter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Syntax highlighter',
  summary: 'A C snippet is tokenised with the text functions (TextAppend to build it, TextFindIndex to find comment ends, TextSubtext and TextIsEqual to classify words) and drawn glyph by glyph on a fixed grid with line numbers, smooth scrolling and a scanning cursor.',
  section: 'Text',
  tags: ['TextFindIndex', 'TextSubtext', 'TextIsEqual', 'TextAppend', 'DrawTextCodepoint', 'GetMouseWheelMove', 'ColorAlpha'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
