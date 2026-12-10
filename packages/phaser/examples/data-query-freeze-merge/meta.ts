// phaser example: Query, merge, freeze and pop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query, merge, freeze and pop',
  summary:
    'A scene\'s DataManager has bulk operations: query by regular expression, merge defaults without overwriting, freeze to ignore writes, and pop to read and delete. The table shows the store after each step.',
  section: 'Data and Events',
  tags: ['data.query', 'data.merge', 'data.freeze', 'data.pop', 'data.remove', 'data.getAll', 'data.count'],
  docs: ['repo/skills/data-manager/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
