// css-doodle showcase: Halftone press
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Halftone press',
  summary:
    'A screen-printed gig poster for an invented night, LOW TIDE. The art is a nested doodle drawn once as a texture, and one @pattern prints it as three spot inks, each its own rotated dot screen with the dot radius read from one colour channel of the art, overprinted by multiplication on grainy paper. Drag the sun to relight the plate, then pick an ink set, a screen size, or how badly the plates are out of register.',
  tags: ['@pattern', 'texture', '@svg', 'rot', 'rand', 'noise', 'fbm', 'shape()', 'multiply overprint'],
  docs: [
    'pages/css-doodle-com/reference/function-pattern.md',
    'pages/css-doodle-com/reference/function-svg.md',
    'repo/docs/languages.md',
  ],
  added: '2026-12-19',
});
