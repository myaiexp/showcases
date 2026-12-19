// motion showcase: Music player
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Music player',
  summary:
    'A music app: albums with covers drawn from a seed, and a mini-player that grows into the now-playing screen. Swipe the cover for the next track, pull the screen down to shrink it away, drag the scrubber, then open the queue: drag a handle to reorder, swipe a row left to remove it.',
  tags: ['animateLayout', 'shared layout id', 'drag', 'directionLock', 'constraints', 'press', 'mapValue', 'transformValue', 'styleEffect', 'svg path d morph', 'springs', 'stagger'],
  docs: [
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/svg-animation.md',
    'pages/motion-dev/docs/spring.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/animate.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
