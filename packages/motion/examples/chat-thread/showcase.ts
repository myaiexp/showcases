// motion showcase: Chat thread
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Chat thread',
  summary:
    'A messenger with an invented friend. Type and send: the message flies from the composer into the thread on a shared layout id and the thread shifts around it while a typing indicator bounces and a reply arrives. Hold a bubble for 0.45 s: the thread blurs, the bubble lifts and the reaction bar pops out in a stagger, then your pick springs onto the bubble. Swipe a bubble right on elastic bounds and a reply arrow grows with the drag; past the threshold a quote slides into the composer. Moving first cancels the pending hold, so a swipe never opens reactions. Hold the mic to record: slide left past 100 px and release to cancel with a shake, release in place to send a voice note whose bars play back. The thread keeps its last 40 messages.',
  tags: ['press', 'hold', 'drag', 'axis', 'elastic constraints', 'snapToOrigin', 'animateLayout', 'data-layout-id', 'shared transitions', 'transformValue', 'mapValue', 'motionValue', 'styleEffect', 'stagger', 'repeat', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/animate.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
