// phaser example: Texture frames
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Texture frames',
  summary:
    'One canvas texture holds four named frames cut with texture.add. A sprite swaps between them with setFrame, and the row below shows every frame at once.',
  section: 'Sprites and Images',
  tags: ['textures.createCanvas', 'texture.add', 'setFrame', 'getFrameNames'],
  docs: ['repo/skills/sprites-and-images/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
