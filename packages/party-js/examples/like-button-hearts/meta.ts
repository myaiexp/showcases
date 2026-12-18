// party-js example: Like button hearts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Like button hearts',
  summary:
    'A Path2D heart scaled into shape space, launched from the button’s measured area. Orientation and spin are locked to the vertical axis, so each heart flips like a card, and createLighting with a peak above 1 makes it flash as it faces you. sparkles() adds a pink ring.',
  section: 'Highlights',
  tags: ['createEffect', 'path shape', 'Path2D', 'measureTarget', 'emitFrom', 'randomOrientation', 'randomSpin', 'createLighting', 'sparkles'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/docs/src/content/docs/guides/custom-effects.mdx',
    'repo/docs/src/content/docs/effects/sparkles.mdx',
    'repo/src/samplers/quat.ts',
    'repo/src/samplers/vec3.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
