// motion showcase: Map with a bottom sheet
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Map with a bottom sheet',
  summary:
    'A maps app. A made-up town is drawn in SVG on one layer: drag it and let go to coast with the release velocity, pinch it (or Ctrl and wheel, or the buttons) to zoom about your fingers, and the pins keep their size as you zoom. A bottom sheet has three detents: drag it and the release is projected from your speed to the detent it would reach, where a spring that keeps that velocity settles it. The map dims and the search bar condenses as the sheet rises, and the list inside scrolls only at the full detent. Tap a place and the camera flies to it along an arc, its pin bounces, and the sheet drops to a peek showing the place card; the category chips filter pins and list with a stagger. On a wide screen the sheet becomes a floating side panel.',
  // The library APIs this piece composes.
  tags: ['drag', 'pinch', 'wheel zoom', 'motionValue', 'mapValue', 'transformValue', 'styleEffect', 'springs with velocity', 'arc', 'animateLayout', 'data-layout', 'stagger', 'scopeMotion'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/pinch.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/map-value.md',
    'pages/motion-dev/docs/transform-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/spring.md',
    'pages/motion-dev/docs/arc.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
