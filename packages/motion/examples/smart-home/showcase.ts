// motion showcase: Smart home panel
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Smart home panel',
  summary:
    'A home control panel with four room tiles. Tap a room and the grid reflows into a chip row while that room opens: drag the dimmer grip and the lamp glow follows a spring, hold the thermostat buttons and the setpoint steps faster the longer you hold, pull the blinds cord with elastic ends and a flick. Hold Lock all doors for 1.2 s to fill a ring and close every padlock in a stagger; let go early and it springs back. Morning, Movie and Night change every device in every room through one timeline.',
  tags: ['press', 'hold', 'onRepeat', 'animateLayout', 'data-layout-id', 'drag', 'elastic constraints', 'springValue', 'mapValue', 'transformValue', 'motionValue', 'styleEffect', 'svgEffect', 'attrEffect', 'timeline sequence', 'stagger', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/spring-value.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/svg-effect.md',
    'pages/motion-dev/docs/attr-effect.md',
    'pages/motion-dev/docs/timeline-sequences.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
