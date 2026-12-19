// motion showcase: Checkout flow
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Checkout flow',
  summary:
    'A four-step shop checkout, run in a document of its own because animateView snapshots the whole page. Every step change is an animateView: the step slides out one way and in from the other, back reverses it, the lead product thumbnail is a shared element that morphs from the cart row to each step, and the items inside rise in a stagger. The step bar\'s indicator and the delivery choice slide with animateLayout. In the cart, quantity steppers are press gestures that repeat while held, a row swipes away with drag, and the totals count to their new values. The card preview on the payment step fills as you type, picks its brand from the number and flips over in 3D when the CVC is focused. Confirming draws a checkmark with path lengths and throws pooled confetti on stagger and arc paths. The summary sits beside the steps when wide and collapses into a bar on a phone.',
  tags: ['animateView', 'shared element', 'enter', 'exit', 'animateLayout', 'press', 'hold', 'onRepeat', 'drag', 'styleEffect', 'mapValue', 'motionValue', '3D transforms', 'pathLength', 'stagger', 'arc', 'scopeMotion', 'iframe'],
  docs: [
    'pages/motion-dev/docs/animate-view.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/3d-transforms.md',
    'pages/motion-dev/docs/svg-animation.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/arc.md',
    'pages/motion-dev/docs/scope-motion.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/motion-value.md',
  ],
  added: '2026-12-19',
});
