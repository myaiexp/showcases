// motion showcase: Week calendar
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Week calendar',
  summary:
    'A week calendar with an invented week of meetings, gym, lunches, a dentist and a birthday. Drag an event to another day or time: on release it snaps to the nearest 15 minutes in the column under it on a spring, while events that now overlap re-flow side by side with animateLayout. Drag an event\'s bottom handle to resize it, its height a motion value that snaps back to a quarter hour. Press and hold an empty slot for 0.4 s and a 30-minute event pops in there (moving first cancels the hold, so scrolling never creates one). Day, Week and Agenda switch with shared layout ids, so every event flies to its place in the next view; a now-line moves, the mini-month and the day strip you swipe follow along.',
  tags: ['drag', 'momentum', 'press', 'hold', 'animateLayout', 'data-layout-id', 'shared transitions', 'motionValue', 'transformValue', 'styleEffect', 'springs', 'stagger', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/spring.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/animate.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
