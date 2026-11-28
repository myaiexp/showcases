// VStory example: Background and layerBackground
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Background and layerBackground',
  summary:
    'Story has two background options: background paints the whole canvas and layerBackground the layer the characters live in. With a layerViewBox the layer is a smaller window and layerClip cuts characters at its edge, so a rect sliding across is clipped by it.',
  section: 'Story & Player',
  tags: ['background', 'layerBackground', 'layerViewBox', 'layerClip', 'Story'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
