// crashcat example: Ragdolls down the stairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ragdolls down the stairs',
  summary:
    'Ragdolls of eleven bodies, joined by swing-twist joints at the neck, spine, shoulders and hips and by limited hinges at the elbows and knees, are thrown down a flight of stairs.',
  section: 'Highlights',
  tags: ['swingTwistConstraint.create', 'hingeConstraint.create', 'onBodyPairValidate', 'userData', 'swingTwistConstraint.remove'],
  docs: ['repo/README.md', 'repo/src/constraints/swing-twist-constraint.ts', 'repo/src/constraints/hinge-constraint.ts', 'repo/src/listener.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
