// tsparticles example: Why fullScreen is false here
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Why fullScreen is false here',
  summary:
    'By default tsParticles pins its canvas over the whole window. Every example here sets fullScreen false so the canvas fills only its own scene; the caption reads the canvas style to prove it.',
  section: 'Root Options',
  tags: ['fullScreen', 'fullScreen.enable', 'fullScreen.zIndex'],
  docs: ['repo/markdown/Options/FullScreen.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
