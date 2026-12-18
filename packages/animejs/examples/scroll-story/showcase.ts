// animejs showcase: Scroll Story
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Scroll Story',
  summary:
    'A six-step scrollytelling essay on the phases of a total solar eclipse, scrolling inside its own container. A sticky sky transforms as you read: the Moon crosses the Sun on the raw scroll position, the sky and corona follow it smoothed, a diagram and a horizon glow ride easing curves, and each step reveals its text on enter and reverses on leave. Headings reveal line by line and the corona and the alignment diagram draw themselves.',
  tags: [
    'onScroll',
    'sync: true',
    'sync: smoothing',
    'sync: ease',
    'sync: method names',
    'enter / leave thresholds',
    'createTimeline',
    'splitText',
    'svg.createDrawable',
    'keyframes',
    'stagger',
    'createScope',
  ],
  docs: [
    'pages/animejs-com/documentation/events/onscroll.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-settings/container.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-settings/target.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-thresholds.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-thresholds/numeric-values.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-synchronisation-modes.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-synchronisation-modes/playback-progress.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-synchronisation-modes/smooth-scroll.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-synchronisation-modes/eased-scroll.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-synchronisation-modes/method-names.md',
    'pages/animejs-com/documentation/events/onscroll/scrollobserver-callbacks/onenter.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/text/splittext.md',
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/utilities/stagger/stagger-parameters/stagger-from.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
