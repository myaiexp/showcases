// textmode-js example: Lit ASCII torus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lit ASCII torus',
  summary:
    'A torus and a sphere drawn as 3D meshes of character cells, tumbling under two orbiting point lights, one warm and one cold. Every cell keeps its glyph; the lights shade only the glyph and cell colours, so the shape reads through colour alone. Sizes come from the grid, so the scene fills a card or a page.',
  section: 'Highlights',
  tags: ['torus', 'sphere', 'pointLight', 'ambientLight', 'lightFalloff', 'rotateX', 'push/pop'],
  docs: ['repo/docs/3d-drawing.md', 'repo/docs/lighting.md', 'repo/docs/transforms.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
