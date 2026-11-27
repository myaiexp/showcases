// raylib example: Polyphonic synth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polyphonic synth',
  summary: 'Play the computer keyboard as a two-octave piano: ten voices are mixed in an AudioStream callback, shaped by an ADSR envelope you drag on its own curve, with four band-limited waveforms.',
  section: 'Audio',
  tags: ['LoadAudioStream', 'SetAudioStreamCallback', 'IsKeyDown', 'PlayAudioStream', 'DrawSplineLinear', 'DrawRectangleRounded'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
