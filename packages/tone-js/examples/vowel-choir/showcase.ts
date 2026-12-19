// tone-js showcase: Vowel Choir
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Vowel Choir',
  summary:
    'A choir you shape with a vowel chart. Fat-saw voices sing chords through a vibrato into three parallel band-pass filters tuned to the formants of a, e, i, o and u; a breath of pink noise through the same filters opens each chord. Drag the puck across the vowel trapezoid and the formants glide with it, while a spectrum marks F1 to F3 in Hz and a drawn mouth opens and rounds to match. Six chord pads, or Auto, which sings an original progression while the puck wanders.',
  tags: ['PolySynth', 'FatOscillator', 'Vibrato', 'Filter', 'bandpass', 'Noise', 'AmplitudeEnvelope', 'Reverb', 'Limiter', 'Part', 'Loop', 'Frequency.harmonize', 'frequency.rampTo', 'FFT', 'Tone.immediate'],
  docs: [
    'repo/Tone/instrument/PolySynth.ts',
    'repo/Tone/source/oscillator/FatOscillator.ts',
    'repo/Tone/effect/Vibrato.ts',
    'repo/Tone/component/filter/Filter.ts',
    'repo/Tone/source/Noise.ts',
    'repo/Tone/component/envelope/AmplitudeEnvelope.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/event/Part.ts',
    'repo/Tone/event/Loop.ts',
    'repo/Tone/core/type/Frequency.ts',
    'repo/Tone/component/analysis/FFT.ts',
    'repo/Instruments.md',
    'repo/Transport.md',
    'repo/Effects.md',
  ],
  added: '2026-12-19',
});
