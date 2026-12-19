// motion showcase: Watch home screen
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Watch home screen',
  summary:
    'A smartwatch home screen: 37 app bubbles on a hexagonal grid that swell in the middle of the round face and shrink toward the rim as you drag the field and let it glide. The digital crown beside the face zooms the grid (drag it, or scroll over it) and goes home when pressed. Tap Activity, Timer or Weather and the bubble grows into a working app: staggered ring fills, a dial you set by dragging that then counts down, a forecast that rises in.',
  tags: ['drag', 'momentum', 'elastic constraints', 'motionValue', 'transformValue', 'styleEffect', 'springValue', 'press', 'animateLayout', 'data-layout-id', 'svgEffect', 'attrEffect', 'stagger', 'distance', 'clamp'],
  docs: [
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/spring-value.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/svg-effect.md',
    'pages/motion-dev/docs/attr-effect.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/distance.md',
    'pages/motion-dev/docs/clamp.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
