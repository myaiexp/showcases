// animejs showcase: Card Deck
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Card Deck',
  summary:
    'A swipeable deck of generated star-chart cards: drag to tilt and stamp, flick to throw with your own velocity, undo on a spring, shuffle with a fan-out.',
  tags: ['createDraggable', 'createAnimatable', 'createTimer', 'spring', 'stagger', 'createTimeline', 'createDrawable', 'utils.shuffle', 'createScope'],
  docs: [
    'pages/animejs-com/documentation/draggable.md',
    'pages/animejs-com/documentation/draggable/draggable-properties.md',
    'pages/animejs-com/documentation/draggable/draggable-callbacks/onrelease.md',
    'pages/animejs-com/documentation/draggable/draggable-settings/container.md',
    'pages/animejs-com/documentation/draggable/draggable-callbacks/ongrab.md',
    'pages/animejs-com/documentation/draggable/draggable-methods/setx.md',
    'pages/animejs-com/documentation/draggable/draggable-methods/reset.md',
    'pages/animejs-com/documentation/draggable/draggable-methods/enable.md',
    'pages/animejs-com/documentation/timer.md',
    'pages/animejs-com/documentation/animatable.md',
    'pages/animejs-com/documentation/easings/spring.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/utilities/shuffle.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
