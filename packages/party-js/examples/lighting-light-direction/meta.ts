// party-js example: Light direction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Light direction',
  summary:
    'Turning squares under the effect\'s light option, a live function read every frame. A select swaps the direction between front, sides and top left.',
  section: 'Colors and lighting',
  tags: ['light', 'Live', 'createEffect'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
    'repo/src/render/frame.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
