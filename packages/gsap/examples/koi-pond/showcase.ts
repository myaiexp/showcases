// gsap showcase: Koi Pond
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Koi Pond',
  summary:
    'A calm top-down pond with four koi. Each head follows a generated MotionPath route and the body segments trail it on the GSAP ticker through quickSetter, so the fish bend as they turn; fins and tail beat on a CustomWiggle ease, faster when a fish hurries. Tap the water for a DrawSVG ripple and a pellet, and the nearest koi breaks off its route to eat it. Drag the lily pads: Draggable with inertia keeps them in the pond while they drift.',
  tags: ['MotionPathPlugin', 'ticker', 'quickSetter', 'CustomWiggle', 'Draggable', 'InertiaPlugin', 'DrawSVGPlugin', 'utils.random', 'utils.pipe', 'timeline', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/MotionPathPlugin.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-ticker.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-quickSetter-.md',
    'pages/gsap-com/docs/v3/Eases/CustomWiggle.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable/applyBounds-.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/DrawSVGPlugin.md',
    'pages/gsap-com/docs/v3/GSAP/UtilityMethods/random-.md',
    'pages/gsap-com/docs/v3/GSAP/UtilityMethods/pipe-.md',
    'pages/gsap-com/docs/v3/GSAP/UtilityMethods/wrap-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
  ],
  added: '2026-12-19',
});
