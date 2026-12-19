// gsap showcase: Paper Toss
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Paper Toss',
  summary:
    'Flick a crumpled sheet of paper at the office bin. InertiaPlugin reads the flick, a PhysicsProps tween flies the ball with gravity on one axis and a fan\'s wind on another, and each outcome takes over from there: a MotionPath drop with a CustomWiggle bin shake, a CustomBounce rim kick, or a miss that rolls out under friction.',
  tags: ['Draggable', 'InertiaPlugin', 'PhysicsPropsPlugin', 'MotionPathPlugin', 'CustomWiggle', 'CustomBounce', 'timeline', 'timeScale', 'quickSetter', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/Draggable.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable/applyBounds-.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin/static-track-.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin/static-getVelocity-.md',
    'pages/gsap-com/docs/v3/Plugins/PhysicsPropsPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/MotionPathPlugin.md',
    'pages/gsap-com/docs/v3/Eases/CustomWiggle.md',
    'pages/gsap-com/docs/v3/Eases/CustomBounce.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-quickSetter-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/Tween/timeScale-.md',
  ],
  added: '2026-12-19',
});
