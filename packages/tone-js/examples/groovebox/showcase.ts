// tone-js showcase: Groovebox
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Groovebox',
  summary:
    'A six-track drum machine and acid bass on a dark hardware panel. One 16-step Sequence on the Transport drives a kick, snare, clap, two hats and a saw bass through channel strips, an echo and a reverb bus, with swing, four pattern slots that switch on the bar line, and bass steps you drag to change pitch.',
  tags: [
    'Sequence',
    'Transport',
    'swing',
    'MembraneSynth',
    'NoiseSynth',
    'MetalSynth',
    'MonoSynth',
    'Filter',
    'Distortion',
    'Channel',
    'Gain',
    'FeedbackDelay',
    'Reverb',
    'Limiter',
    'Draw',
    'Offline',
  ],
  docs: [
    'repo/Tone/event/Sequence.ts',
    'repo/Tone/core/clock/Transport.ts',
    'repo/Tone/instrument/MembraneSynth.ts',
    'repo/Tone/instrument/NoiseSynth.ts',
    'repo/Tone/instrument/MetalSynth.ts',
    'repo/Tone/instrument/MonoSynth.ts',
    'repo/Tone/component/channel/Channel.ts',
    'repo/Tone/component/filter/Filter.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/core/context/Gain.ts',
    'repo/Tone/effect/Distortion.ts',
    'repo/Tone/effect/FeedbackDelay.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Transport.md',
    'repo/Accurate-Timing.md',
  ],
  added: '2026-12-19',
});
