// motion showcase: Story editor
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Story editor',
  summary:
    'A slideshow editor whose story is one Motion timeline that you change while it plays. Each slide in the filmstrip is a label and a handful of segments: drag a slide by its grip to reorder and the segments move, add a slide and its segments are added, delete one and they are removed, pick Slide, Zoom or Fade and that slide is replaced in place. Under the stage a ruler has a playhead you drag to scrub, label chips that play to their slide, play and pause, and 0.5x, 1x and 2x speed.',
  tags: ['timeline sequence', 'labels', 'add', 'move', 'remove', 'call', 'playTo', 'time', 'speed', 'drag', 'animateLayout', 'stagger', 'motionValue', 'styleEffect', 'scopeMotion'],
  docs: [
    'pages/motion-dev/docs/timeline-sequences.md',
    'pages/motion-dev/docs/drag.md',
    'pages/motion-dev/docs/layout-animations.md',
    'pages/motion-dev/docs/stagger.md',
    'pages/motion-dev/docs/motion-value.md',
    'pages/motion-dev/docs/style-effect.md',
    'pages/motion-dev/docs/scope-motion.md',
  ],
  added: '2026-12-19',
});
