// melonjs example: Procedural Tone and Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedural Tone and Noise',
  summary:
    'audio.tone and audio.noise make sound with no files: one options object, duration in seconds required, with wave, pitchSlide, layered partials, a noise filter, and delay to sequence notes on the audio clock instead of with timers.',
  section: 'Audio',
  tags: ['audio.tone', 'audio.noise', 'freq', 'wave', 'pitchSlide', 'filter', 'filterSweep', 'delay', 'pan'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
