// tone-js showcase: Firefly Field
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Firefly Field',
  summary:
    'Six fireflies singing around you in a night meadow. Each is an FM oscillator behind an amplitude envelope and an HRTF 3D panner, chirping on its own probabilistic loop through a shared reverb and a faint meadow bed. Drag to turn your head, tap a firefly to call it closer, or call them all into a chorus on the next bar. Best with headphones.',
  tags: ['FMOscillator', 'AmplitudeEnvelope', 'Panner3D', 'HRTF', 'Loop', 'probability', 'Reverb', 'Noise', 'AutoFilter', 'Limiter', 'Transport', 'nextSubdivision', 'Param.rampTo', 'Tone.immediate'],
  docs: [
    'repo/Tone/source/oscillator/FMOscillator.ts',
    'repo/Tone/component/envelope/AmplitudeEnvelope.ts',
    'repo/Tone/component/channel/Panner3D.ts',
    'repo/Tone/event/Loop.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/source/Noise.ts',
    'repo/Tone/effect/AutoFilter.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/core/context/Param.ts',
    'repo/Events.md',
    'repo/Transport.md',
    'repo/Sources.md',
    'repo/Effects.md',
  ],
  added: '2026-12-19',
});
