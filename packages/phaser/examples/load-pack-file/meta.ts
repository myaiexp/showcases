// phaser example: Asset pack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Asset pack',
  summary:
    'A pack is a manifest of files to load in one call. Here the manifest is an object with an image and a spritesheet, and a second pack passed in the scene config loads before preload() runs.',
  section: 'Loading Assets',
  tags: ['load.addPack', 'pack sections', 'files array', 'scene config pack'],
  docs: ['repo/skills/loading-assets/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
