// textmode-js example: Ambient and point lights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ambient and point lights',
  summary:
    'A sphere of # glyphs is lit by an adjustable ambient light and a point light, whose colour you can pick, circling it. The lights change only the glyph and cell colours, so you see the lit side move around the same glyph pattern.',
  section: 'Lighting',
  tags: ['ambientLight', 'pointLight', 'sphere'],
  docs: ['repo/docs/lighting.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
