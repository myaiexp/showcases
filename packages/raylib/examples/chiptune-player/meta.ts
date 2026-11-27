// raylib example: Chiptune player
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chiptune player',
  summary: 'A four-bar song for two pulse channels, a triangle bass and a noise drummer, mixed sample by sample in an AudioStream callback, with a pattern view, per-channel scopes and a spectrum from AttachAudioMixedProcessor.',
  section: 'Audio',
  tags: ['LoadAudioStream', 'SetAudioStreamCallback', 'AttachAudioMixedProcessor', 'PlayAudioStream', 'DrawLineEx', 'ColorFromHSV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
