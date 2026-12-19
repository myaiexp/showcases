// motion showcase: Weather through a day
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Weather through a day',
  summary:
    'A weather app you scrub through a day. Drag the hourly strip, or flick it and let it coast: one hour value runs the whole scene, from a sky that shifts through dawn, noon, dusk and night colours to a sun and moon on their arcs, clouds drifting at parallax speeds, rain in the hours the forecast has it and skyline windows that light after dusk. Swipe the scene to change city, with the release projected from your swipe speed, or pull it down to refresh: the spinner turns with the pull, spins on release and the forecast re-rolls with a staggered rise.',
  tags: ['motionValue', 'mapValue', 'transformValue', 'styleEffect', 'springValue', 'drag', 'momentum', 'elastic constraints', 'directionLock', 'press', 'stagger', 'animateLayout', 'data-layout-id', 'wrap', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/spring-value.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/wrap.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
