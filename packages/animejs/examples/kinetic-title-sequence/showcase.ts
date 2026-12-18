// animejs showcase: Kinetic Title Sequence
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Kinetic Title Sequence',
  summary:
    'A looping opening-title sequence for a fictional festival film: spring-dropped letters, text that resolves out of noise, 3D word flips with a hand-drawn line, and a credit roll that turns the stage paper-white. One timeline, four scenes overlapped by label, with a transport that scrubs it.',
  tags: [
    'createTimeline',
    'timeline labels',
    'time position',
    'splitText',
    'scrambleText',
    'spring',
    'stagger',
    'svg.createDrawable',
    'CSS variables',
    'createScope',
    'seek',
  ],
  docs: [
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/timeline/time-position.md',
    'pages/animejs-com/documentation/timeline/timeline-methods/label.md',
    'pages/animejs-com/documentation/timeline/timeline-methods/seek.md',
    'pages/animejs-com/documentation/text/splittext.md',
    'pages/animejs-com/documentation/text/splittext/textsplitter-methods/revert.md',
    'pages/animejs-com/documentation/text/scrambletext.md',
    'pages/animejs-com/documentation/text/scrambletext/scrambletext-parameters.md',
    'pages/animejs-com/documentation/text/scrambletext/scrambletext-parameters/chars.md',
    'pages/animejs-com/documentation/timeline/timeline-properties.md',
    'pages/animejs-com/documentation/animation/animatable-properties/css-variables.md',
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/easings/spring.md',
    'pages/animejs-com/documentation/animation/tween-value-types/css-variable.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
