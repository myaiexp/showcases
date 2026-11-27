// raylib example: Chime garden
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chime garden',
  summary: 'Balls bounce down a field of tuned bars. One synthesised bell sample is shared by a pool of LoadSoundAlias copies, and SetSoundPitch turns it into ten pentatonic notes while the struck bar visibly rings.',
  section: 'Audio',
  tags: ['LoadSoundAlias', 'SetSoundPitch', 'SetSoundPan', 'LoadSoundFromWave', 'DrawLineEx', 'DrawCircleLinesV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
