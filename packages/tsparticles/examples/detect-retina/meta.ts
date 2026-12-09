// tsparticles example: Retina detection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Retina detection',
  summary:
    'With detectRetina on, the canvas is drawn at device pixels so edges stay sharp on dense screens. The caption compares the backing size with the layout size.',
  section: 'Root Options',
  tags: ['detectRetina', 'devicePixelRatio'],
  docs: ['repo/markdown/Options.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
