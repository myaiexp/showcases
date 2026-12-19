// tone-js showcase: Patch Bay
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Patch Bay',
  summary:
    'A small modular synth you patch with cables. Two oscillators, noise, an LFO, a filter, an envelope, a VCA and a feedback delay sit in a rack; drag from an output jack to an input jack and the cable connects live, tap a cable to pull it out. Control inputs run through an amount stage into detune, cutoff and gain, loops are refused unless they pass through the delay, and four presets show what a handful of cables can do.',
  tags: [
    'Oscillator',
    'Noise',
    'LFO',
    'Envelope',
    'Filter',
    'Gain',
    'Multiply',
    'FeedbackDelay',
    'Volume',
    'Limiter',
    'Waveform',
    'Signal',
    'connect',
    'disconnect',
    'Offline',
  ],
  docs: [
    'repo/Tone/source/oscillator/Oscillator.ts',
    'repo/Tone/source/Noise.ts',
    'repo/Tone/source/oscillator/LFO.ts',
    'repo/Tone/component/envelope/Envelope.ts',
    'repo/Tone/component/filter/Filter.ts',
    'repo/Tone/core/context/Gain.ts',
    'repo/Tone/signal/Multiply.ts',
    'repo/Tone/signal/Signal.ts',
    'repo/Tone/effect/FeedbackDelay.ts',
    'repo/Tone/component/channel/Volume.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/component/analysis/Waveform.ts',
  ],
  added: '2026-12-19',
});
