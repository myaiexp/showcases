// gsap showcase: Morph Clock
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Morph Clock',
  summary:
    'A clock, stopwatch and timer whose big numerals are single strokes that MorphSVG from digit to digit, each column settling on its own CustomEase. A DrawSVG ring tracks the seconds, a Flip reshapes the face between modes and adds lap rows, and the timer is set by flicking a rotating dial that snaps to whole minutes.',
  tags: ['MorphSVG', 'DrawSVG', 'Flip', 'Draggable', 'InertiaPlugin', 'CustomEase', 'timeline', 'stagger', 'ticker', 'quickSetter', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/MorphSVGPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/DrawSVGPlugin.md',
    'pages/gsap-com/docs/v3/Eases/CustomEase.md',
    'pages/gsap-com/docs/v3/Plugins/Flip.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-from-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-getState-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-killFlipsOf-.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable/rotation.md',
    'pages/gsap-com/docs/v3/Plugins/Draggable/vars.md',
    'pages/gsap-com/docs/v3/Plugins/InertiaPlugin.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-ticker.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-quickSetter-.md',
  ],
  added: '2026-12-19',
});
