// gsap showcase: Departures
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Departures',
  summary:
    'A split-flap airport board on a fast clock: every character folds through its in-between letters and lands on a bounce, remarks scramble from BOARDING to GATE CLOSED to DEPARTED, rows re-sort as flights slip, and a tap opens the route as a drawn arc with a plane flying it.',
  tags: ['timeline', 'repeat', 'onRepeat', 'stagger', 'CustomBounce', 'ScrambleText', 'Flip', 'DrawSVG', 'MotionPath', 'utils.wrap', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-context-.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-utils.md',
    'pages/gsap-com/docs/v3/Eases/CustomBounce.md',
    'pages/gsap-com/docs/v3/Plugins/ScrambleTextPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/Flip.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-getState-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-from-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-killFlipsOf-.md',
    'pages/gsap-com/docs/v3/Plugins/DrawSVGPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/MotionPathPlugin.md',
  ],
  added: '2026-12-19',
});
