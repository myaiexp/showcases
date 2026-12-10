// phaser example: Game object data and changedata
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Game object data and changedata',
  summary:
    'Any game object carries its own key-value store. Four enemies hold hp in setData, incData lowers it, and the object\'s own changedata-hp event drives the flash and health bar. When hp hits zero toggleData marks it dead.',
  section: 'Data and Events',
  tags: ['setData', 'getData', 'incData', 'toggleData', 'changedata-key', 'setdata'],
  docs: ['repo/skills/data-manager/SKILL.md', 'repo/skills/events-system/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
