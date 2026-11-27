// raylib example: Echo and filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Echo and filter',
  summary: 'A synthesised pluck loop runs through an AttachAudioStreamProcessor effect: a ping-pong delay with feedback into a resonant low-pass, with knobs for each and dry against wet level histories.',
  section: 'Audio',
  tags: ['AttachAudioStreamProcessor', 'LoadAudioStream', 'SetAudioStreamCallback', 'PlayAudioStream', 'DrawRing', 'DrawLineEx'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
