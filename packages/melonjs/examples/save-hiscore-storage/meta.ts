// melonjs example: Persistence with save: a high score and a visit counter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Persistence with save: a high score and a visit counter',
  summary:
    'save.add registers keys that plain assignment writes to localStorage, or to memory when the page has none. The returned handle keeps its types, the visit counter rises on each load, and remove forgets a key.',
  section: 'Scenes and state',
  tags: ['save.add', 'save.remove', 'device.localStorage', 'Text'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
