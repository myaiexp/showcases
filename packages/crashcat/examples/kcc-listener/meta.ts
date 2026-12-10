// crashcat example: KCC: Listener Callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Listener Callbacks',
  summary:
    "A character walks through a ghost wall that rejects it in onContactValidate, then onto a conveyor strip whose body velocity is raised in onAdjustBodyVelocity; contact added and removed events are shown as they fire.",
  section: 'Character Controllers',
  tags: ['CharacterListener.onContactValidate', 'CharacterListener.onAdjustBodyVelocity', 'CharacterListener.onContactAdded', 'CharacterListener.onContactRemoved', 'kcc.update'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
