// tsparticles example: Particles that spell a word
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles that spell a word',
  summary:
    'The canvas mask plugin draws a word on a hidden canvas and puts one particle on each solid pixel; the pointer swells and whitens the dots it passes.',
  section: 'Highlights',
  tags: ['canvasMask', 'canvasMask.text', 'canvasMask.pixels.filter', 'canvasMask.scale', 'onHover', 'bubble'],
  docs: [
    'repo/markdown/Options/Plugins/CanvasMask.md',
    'repo/plugins/canvasMask/README.md',
    'repo/markdown/Options/Interactivity.md',
    'repo/markdown/Options/Interactivity/Hover.md',
    'repo/markdown/Options/Interactivity/Modes.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
