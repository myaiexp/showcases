// phaser example: Synth keys with detune
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Synth keys with detune',
  summary:
    'A plucked note is synthesised in code, decoded with sound.decodeAudio, and played on eight on-screen keys. One sample is the whole instrument: each key plays it with a detune in cents, so the keys land on a major scale.',
  section: 'Audio',
  tags: ['sound.decodeAudio', 'sound.play', 'detune', 'Sound.Events.DECODED', 'audio config'],
  docs: ['repo/skills/audio-and-sound/SKILL.md'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-10',
});
