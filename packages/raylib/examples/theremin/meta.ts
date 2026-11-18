// raylib example: Theremin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theremin',
  summary: 'Play a gliding, vibrato tone with the mouse: an AudioStream callback synthesises every sample, and the scope draws the wave it just produced.',
  section: 'Audio',
  tags: ['LoadAudioStream', 'SetAudioStreamCallback', 'PlayAudioStream', 'InitAudioDevice', 'DrawLineEx'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
