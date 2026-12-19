// tone-js showcase: Bounce Garden
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Bounce Garden',
  summary:
    'Droppers release balls on the Transport that fall under fixed-step physics and bounce off ledges you draw with a finger. Each bounce is a note: pitch from the ledge length on a chosen scale, loudness from the impact, pan from where it lands, a bell, string or wood voice per dropper, all through echo, reverb and a compressor.',
  tags: ['Loop', 'Transport', 'FMSynth', 'PluckSynth', 'MembraneSynth', 'Panner', 'FeedbackDelay', 'Reverb', 'Compressor', 'Limiter', 'Draw', 'Tone.immediate', 'voice pools'],
  docs: [
    'repo/Tone/event/Loop.ts',
    'repo/Transport.md',
    'repo/Tone/instrument/FMSynth.ts',
    'repo/Tone/instrument/PluckSynth.ts',
    'repo/Tone/instrument/MembraneSynth.ts',
    'repo/Tone/component/channel/Panner.ts',
    'repo/Tone/effect/FeedbackDelay.ts',
    'repo/Tone/effect/Reverb.ts',
    'repo/Tone/component/dynamics/Compressor.ts',
    'repo/Tone/component/dynamics/Limiter.ts',
    'repo/Tone/component/filter/Filter.ts',
  ],
  added: '2026-12-19',
});
