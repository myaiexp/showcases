// tone-js showcase: Euclid Orbits
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Euclid Orbits',
  summary:
    'Five concentric rings, each a Euclidean rhythm of k pulses over n steps on its own Sequence: kick, clave, shaker, a bass that walks the chord and a bell that arpeggiates it. Every ring turns once a bar against a fixed strike line, so 4, 3, 10, 8 and 5 steps meet in a visible polyrhythm and the moments they strike together light up. Tap a ring to set its steps, pulses, rotation and mute, or drag around it to turn it; edits take over at the next bar so the groove never stumbles.',
  tags: ['Sequence', 'subdivision', 'Transport', 'swing', 'bpm.rampTo', 'MembraneSynth', 'MetalSynth', 'NoiseSynth', 'MonoSynth', 'FMSynth', 'Channel', 'FeedbackDelay', 'Reverb', 'Limiter', 'Waveform', 'FFT', 'scheduleOnce', 'getTicksAtTime', 'Tone.immediate'],
  docs: [
    'repo/Tone/event/Sequence.ts',
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/instrument/MembraneSynth.ts',
    'repo/Tone/instrument/MetalSynth.ts',
    'repo/Tone/instrument/NoiseSynth.ts',
    'repo/Tone/instrument/MonoSynth.ts',
    'repo/Tone/instrument/FMSynth.ts',
    'repo/Tone/component/channel/Channel.ts',
    'repo/Tone/effect/FeedbackDelay.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/component/analysis/Waveform.ts',
    'repo/Tone/component/analysis/FFT.ts',
    'repo/Transport.md',
    'repo/Instruments.md',
  ],
  added: '2026-12-19',
});
