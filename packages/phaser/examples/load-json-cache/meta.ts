// phaser example: JSON in the cache
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON in the cache',
  summary:
    'load.json takes a ready-made object in place of a URL and stores it in the JSON cache, optionally just one sub-object through dataKey. The scene builds a small level from cache.json.get and lists what the cache holds.',
  section: 'Loading Assets',
  tags: ['load.json', 'cache.json.get', 'cache.json.exists', 'cache.json.getKeys', 'dataKey'],
  docs: ['repo/skills/loading-assets/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
