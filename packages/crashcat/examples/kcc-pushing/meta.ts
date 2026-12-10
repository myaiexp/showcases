// crashcat example: KCC: Pushing Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Pushing Bodies',
  summary:
    "Three characters each walk into a crate of a different mass: the character's maxStrength limits how hard it can push, so the light crate slides away, the medium one moves slowly and the heavy one hardly budges. A slider changes maxStrength.",
  section: 'Character Controllers',
  tags: ['kcc.create', 'KCCSettings.mass', 'KCCSettings.maxStrength', 'CharacterContactSettings.canReceiveImpulses'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
