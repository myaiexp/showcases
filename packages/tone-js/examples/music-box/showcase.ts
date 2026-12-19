// tone-js showcase: Music Box
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Music Box',
  summary:
    'A wind-up cylinder music box. Fifteen slightly out-of-tune FM bell tines are plucked by pins on a brass drum whose spring motor is the Transport tempo: wind the crank and it plays fast, then slows and stops as the spring runs down. Unroll the drum into a sheet and tap pins in or out while it plays.',
  tags: ['PolySynth', 'FMSynth', 'Part', 'Transport', 'bpm.rampTo', 'transport.pause', 'Frequency.transpose', 'MetalSynth', 'NoiseSynth', 'Filter', 'Reverb', 'Limiter', 'Draw', 'FFT', 'Waveform'],
  docs: [
    'repo/Tone/event/Part.ts',
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/core/clock/TickParam.ts',
    'repo/Tone/instrument/PolySynth.ts',
    'repo/Tone/instrument/FMSynth.ts',
    'repo/Tone/instrument/MetalSynth.ts',
    'repo/Tone/instrument/NoiseSynth.ts',
    'repo/Tone/core/type/Frequency.ts',
    'repo/Tone/component/filter/Filter.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/core/util/Draw.ts',
    'repo/Transport.md',
  ],
  added: '2026-12-19',
});
