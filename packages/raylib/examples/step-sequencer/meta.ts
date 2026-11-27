// raylib example: Step sequencer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Step sequencer',
  summary: 'A 16-step drum machine with no audio files: kick, snare, hat, clap and tom are synthesised into Waves, played with LoadSoundFromWave, and sequenced with tempo, swing and a moving playhead.',
  section: 'Audio',
  tags: ['Wave', 'LoadSoundFromWave', 'PlaySound', 'InitAudioDevice', 'DrawRectangleRounded', 'MemAlloc'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
