// motion showcase: Photo library
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Photo library',
  summary:
    'A photos app: thirty landscapes in justified rows grouped by trip. Pinch the grid to change its columns, tap a photo to grow it into a lightbox, pinch to zoom, flick sideways to page, drag down to fly it back home.',
  tags: ['animateLayout', 'shared layout id', 'pinch', 'drag', 'directionLock', 'mapValue', 'transformValue', 'styleEffect', 'propEffect', 'springs'],
  docs: [
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/pinch.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/prop-effect.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/spring.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
