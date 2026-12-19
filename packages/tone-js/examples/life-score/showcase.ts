// tone-js showcase: Life Score
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Life Score',
  summary:
    "Conway's Game of Life as a sequencer. A playhead sweeps the 16 by 10 grid one column per sixteenth; every live cell sounds its pentatonic note on a PolySynth, the lowest cell in the bottom rows adds one bass note, and a new generation lands on each bar line. Paint cells with a finger, drop gliders, tune the tempo. If the board dies or freezes, a spark seeds a new pattern.",
  tags: [
    'Transport',
    'scheduleRepeat',
    'PolySynth',
    'MonoSynth',
    'PingPongDelay',
    'StereoWidener',
    'Reverb',
    'Limiter',
    'Draw',
    'Offline',
  ],
  docs: [
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/instrument/PolySynth.ts',
    'repo/Tone/instrument/MonoSynth.ts',
    'repo/Tone/effect/PingPongDelay.ts',
    'repo/Tone/effect/StereoWidener.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Transport.md',
    'repo/Accurate-Timing.md',
  ],
  added: '2026-12-19',
});
