// aframe example: sound: poolSize for overlapping plays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sound: poolSize for overlapping plays",
  summary: "poolSize is how many instances of one sound may play at the same time. With the default 1, a second press while the chime is still ringing does not overlap it; with a larger pool the presses stack. A slider rebuilds the sound with a new poolSize, and the button starts it with playSound().",
  section: 'Components',
  tags: ["sound", "poolSize", "playSound"],
  docs: ["repo/docs/components/sound.md"],
  provenance: 'pure',
  audio: true,
  added: '2026-11-15',
});
