// raylib example: Kinetic typography
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kinetic typography',
  summary: 'Six phrases animated one glyph at a time: waves, spins, pops, drops, an orbit and a typewriter, each glyph placed with GetCodepointNext and MeasureTextEx and drawn by DrawTextCodepoint or DrawTextPro with its own rotation, scale and colour.',
  section: 'Text',
  tags: ['DrawTextCodepoint', 'DrawTextPro', 'GetCodepointNext', 'CodepointToUTF8', 'MeasureTextEx', 'ColorFromHSV', 'SetTextureFilter'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
