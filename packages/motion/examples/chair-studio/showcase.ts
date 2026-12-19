// motion showcase: Chair studio
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Chair studio',
  summary:
    'A 3D armchair configurator where Motion drives Three.js. The Halden chair is built from primitives on the stage and turns as you drag it: an invisible proxy is dragged with momentum and its value becomes the chair\'s yaw, so a flick keeps spinning and coasts to a stop. Fabric and leg swatches animate each material\'s colour with a stagger across the parts while the price counts to its new total. Explode runs one timeline over chair parts, the whole chair and DOM callouts, whose labels follow the parts\' projected positions each frame. View buttons fly the camera on springs, and the spec panel scrolls in its own container while scroll progress moves the camera through its chapters.',
  tags: ['animate', 'threeEffect', 'Three.js', 'drag', 'momentum', 'motionValue', 'transformValue', 'styleEffect', 'sequence', 'stagger', 'spring', 'scroll', 'container', 'press', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/three.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/timeline-sequences.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/scroll.md',
    'pages/motion-dev/docs/press.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
