// raylib example: Retro SFX generator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Retro SFX generator',
  summary: 'Design game sound effects with sliders: wave shape, pitch slide, envelope, vibrato and noise are rendered sample by sample into a Wave, loaded with LoadSoundFromWave and plotted.',
  section: 'Audio',
  tags: ['Wave', 'LoadSoundFromWave', 'PlaySound', 'UnloadSound', 'MemAlloc', 'DrawRectangleRounded'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
