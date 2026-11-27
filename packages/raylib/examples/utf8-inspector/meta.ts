// raylib example: UTF-8 inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'UTF-8 inspector',
  summary: 'Type or pick a string and see it taken apart: GetCodepointNext decodes it, CodepointToUTF8 re-encodes each codepoint, and every byte is drawn as a box with its hex and bits, prefix bits coloured. A walker steps forward with GetCodepointNext and back with GetCodepointPrevious.',
  section: 'Text',
  tags: ['GetCodepointNext', 'GetCodepointPrevious', 'CodepointToUTF8', 'GetCodepointCount', 'TextLength', 'GetGlyphInfo', 'GetCharPressed'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
