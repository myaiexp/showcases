// niivue example: Silhouette and Gradient Edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Silhouette and Gradient Edges',
  summary:
    'setGradientOpacity(gradientOpacity, renderSilhouette) lets the shader\'s gradient magnitude shape opacity. The second argument makes the core of the volume transparent so only rims remain.',
  section: 'WebGL',
  tags: ['setGradientOpacity', 'renderSilhouette', 'gradientOpacity'],
  docs: ['repo/packages/docs/docs/webgl.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
