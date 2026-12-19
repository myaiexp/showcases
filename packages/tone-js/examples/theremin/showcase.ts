// tone-js showcase: Aurora Theremin
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Aurora Theremin',
  summary:
    'A night-sky theremin for up to four fingers. Each touch owns a fat-oscillator synth with its own filter and vibrato LFO: slide for pitch over three octaves (free, or gliding between scale notes), rise for brightness. Every finger trails a ribbon drawn along the live waveform, and the spectrum raises aurora curtains behind it.',
  tags: ['Synth', 'FatOscillator', 'Filter', 'LFO', 'detune', 'frequency.rampTo', 'Chorus', 'PingPongDelay', 'Reverb', 'Limiter', 'Waveform', 'FFT', 'Frequency.toNote', 'Tone.immediate'],
  docs: [
    'repo/Tone/instrument/Synth.ts',
    'repo/Tone/source/oscillator/FatOscillator.ts',
    'repo/Tone/component/filter/Filter.ts',
    'repo/Tone/source/oscillator/LFO.ts',
    'repo/Tone/effect/Chorus.ts',
    'repo/Tone/effect/PingPongDelay.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/component/analysis/Waveform.ts',
    'repo/Tone/component/analysis/FFT.ts',
    'repo/Tone/core/type/Frequency.ts',
    'repo/Instruments.md',
    'repo/Effects.md',
    'repo/Performance.md',
    'repo/Signals.md',
  ],
  added: '2026-12-19',
});
