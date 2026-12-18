// animejs showcase: Isometric City
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Isometric City',
  summary:
    'A seeded isometric city that assembles itself: tiles flip in from the centre, blocks climb floor by floor on springs, cars follow the ring road, and a day-night timeline lights the windows at dusk. Tap blocks to raise them, scrub the sun, or re-seed.',
  tags: ['createTimeline', 'animate', 'stagger', 'spring', 'createMotionPath', 'createSeededRandom', 'createScope', 'CSS variables'],
  docs: [
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/animation/animatable-properties/css-variables.md',
    'pages/animejs-com/documentation/utilities/stagger/stagger-parameters/stagger-grid.md',
    'pages/animejs-com/documentation/utilities/stagger/stagger-parameters/stagger-use.md',
    'pages/animejs-com/documentation/utilities/stagger/stagger-parameters/stagger-jitter.md',
    'pages/animejs-com/documentation/easings/spring.md',
    'pages/animejs-com/documentation/svg/createmotionpath.md',
    'pages/animejs-com/documentation/utilities/createseededrandom.md',
    'pages/animejs-com/documentation/scope.md',
    'pages/animejs-com/documentation/utilities/random.md',
    'pages/animejs-com/documentation/easings/built-in-eases.md',
  ],
  added: '2026-12-18',
});
