// raylib example: Card shuffler
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Card shuffler',
  summary: 'A deck of cards drawn with shapes is dealt from LoadRandomSequence. Reshuffling with the same SetRandomSeed brings back the same order, and a chip strip flags every position where two shuffles differ.',
  section: 'Core',
  tags: ['LoadRandomSequence', 'SetRandomSeed', 'UnloadRandomSequence', 'DrawRectangleRounded', 'DrawTriangle', 'Vector2Lerp'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
