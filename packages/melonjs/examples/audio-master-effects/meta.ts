// melonjs example: Reverb, Echo and Filter on the Master Mix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reverb, Echo and Filter on the Master Mix',
  summary:
    'melonJS has no built-in reverb or delay, but every clip and tone passes through the master gain, so Web Audio nodes inserted after it apply to the whole mix: a ConvolverNode made from a generated impulse, a feedback DelayNode, and a BiquadFilterNode.',
  section: 'Audio',
  tags: ['audio.getAudioContext', 'audio.getMasterGain', 'ConvolverNode', 'DelayNode', 'BiquadFilterNode', 'audio.tone'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
