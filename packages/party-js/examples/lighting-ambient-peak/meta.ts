// party-js example: createLighting ambient and peak
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'createLighting ambient and peak',
  summary:
    'Squares turning around the vertical axis lit by createLighting({ ambient, peak }). Sliders set the lightness factor for edge-on and face-on particles; a peak above 1 flashes brighter than the colour.',
  section: 'Colors and lighting',
  tags: ['createLighting', 'CreateLightingOptions', 'lighting'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
