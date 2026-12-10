// phaser example: Animation mixing delays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animation mixing delays',
  summary:
    'addMix sets a transition delay between two specific animations. The blob swaps between idle and run every two seconds: idle to run has a 700 ms mix, run to idle none, and the readout shows the queued animation waiting.',
  section: 'Animations',
  tags: ['anims.addMix', 'anims.removeMix', 'sprite.play', 'nextAnim'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
