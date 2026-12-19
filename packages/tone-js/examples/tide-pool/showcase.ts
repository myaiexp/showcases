// tone-js showcase: Tide Pool
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Tide Pool',
  summary:
    'Generative ambient in a rock pool seen from above. A four-chord tide turns every two bars under a pad that moves only the notes that change; five creatures each own a Loop with its own interval, probability and humanize, singing chord tones in their register and panned by where they drift. Tap the water to drop a pebble: nearer the middle is lower, and while the pool runs it lands on the next 16th. Drag a creature to move it, fill and drain the pool, set the tide and depth.',
  tags: ['AMSynth', 'FMSynth', 'Loop', 'scheduleRepeat', 'probability', 'humanize', 'nextSubdivision', 'AutoFilter', 'Chorus', 'Reverb', 'LFO', 'Oscillator', 'Panner', 'Limiter', 'FFT', 'Waveform', 'Tone.immediate'],
  docs: [
    'repo/Tone/instrument/AMSynth.ts',
    'repo/Tone/instrument/FMSynth.ts',
    'repo/Tone/event/Loop.ts',
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/effect/AutoFilter.ts',
    'repo/Tone/effect/Chorus.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/source/oscillator/LFO.ts',
    'repo/Tone/source/oscillator/Oscillator.ts',
    'repo/Tone/component/channel/Panner.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/component/analysis/FFT.ts',
    'repo/Tone/component/analysis/Waveform.ts',
    'repo/Transport.md',
    'repo/Instruments.md',
    'repo/Effects.md',
  ],
  added: '2026-12-19',
});
