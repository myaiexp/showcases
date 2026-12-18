// party-js example: Cursor light
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Light that follows the pointer',
  summary:
    'Tiles fill the pane from a rect emitter and turn slowly in 3D. The effect’s light option is a live value pointing at the pointer, so each tile brightens as it faces it; createLighting with a low ambient and a high peak turns the turning into flashes.',
  section: 'Highlights',
  tags: ['light', 'Live', 'createLighting', 'emitFrom', 'randomOrientation', 'randomSpin', 'polygon shape', 'square shape'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/render/lighting.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
