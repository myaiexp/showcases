// motion showcase: Card wallet
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Card wallet',
  summary:
    'A wallet of four invented payment cards stacked in 3D. Drag the stack down and it fans out, each card sliding on its own spring; tap one to bring it forward while the others tuck behind. The front card tilts towards your pointer (or finger) with a glare that trails the tilt, and a tap on its corner turns it over to show the back. Hold the terminal button and a ring fills; keep holding and the card dips along an arc to the terminal, a checkmark draws, and the ledger below counts the balance down and staggers in the new transaction.',
  tags: ['3D transforms', 'springValue', 'transformValue', 'mapValue', 'motionValue', 'styleEffect', 'drag', 'press', 'hold', 'arc', 'svgEffect', 'pathLength', 'stagger', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/3d-transforms.md',
    'pages/motion-dev/docs/spring-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/arc.md',
    'pages/motion-dev/docs/svg-effect.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
