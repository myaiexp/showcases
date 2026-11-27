// raylib example: Word frequencies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word frequencies',
  summary: 'A paragraph is split with TextSplit, normalised with TextToLower, counted and packed into a word cloud sized by count, with TextIsEqual finding every match. Click a word, in the cloud or in the text, to light up each occurrence.',
  section: 'Text',
  tags: ['TextSplit', 'TextToLower', 'TextIsEqual', 'MeasureTextEx', 'DrawTextEx', 'CheckCollisionPointRec', 'TextFormat'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
