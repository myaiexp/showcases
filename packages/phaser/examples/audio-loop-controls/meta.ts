// phaser example: Looping sound with controls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Looping sound with controls',
  summary:
    'A synthesised arpeggio loop is held as a sound instance, and sliders and buttons drive its volume, rate, detune and pan while play, pause, resume and stop change its state. The progress bar reads sound.seek and lights the current note.',
  section: 'Audio',
  tags: ['sound.add', 'loop', 'volume', 'rate', 'detune', 'pan', 'seek', 'pause', 'resume', 'stop', 'mute'],
  docs: ['repo/skills/audio-and-sound/SKILL.md'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-10',
});
