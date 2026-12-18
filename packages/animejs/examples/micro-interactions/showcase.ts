// animejs showcase: Micro-interactions
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: "Micro-interactions",
  summary: 'A settings and checkout board for an imaginary app, where every control has a crafted motion. Switches with spring thumbs that squash under the press, a heart that bursts into pooled sparks while its counter rolls, a download pill that becomes a drawn progress ring and then morphs into a check, a hamburger that morphs into a close icon, a segmented control whose indicator stretches, an input that shakes or glows, a toast stack that reflows with a layout, and a copy chip that flips. Nothing touches the clipboard.',
  // The library APIs this piece composes.
  tags: ['createTimeline', 'createLayout', 'svg.createDrawable', 'svg.morphTo', 'spring', 'stagger', 'keyframes', 'createScope'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'pages/animejs-com/documentation/animation.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/layout.md',
    'pages/animejs-com/documentation/layout/usage/enter-layout-animation.md',
    'pages/animejs-com/documentation/layout/usage/exit-layout-animation.md',
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/svg/morphto.md',
    'pages/animejs-com/documentation/easings.md',
    'pages/animejs-com/documentation/easings/spring.md',
    'pages/animejs-com/documentation/easings/built-in-eases.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/utilities/set.md',
    'pages/animejs-com/documentation/utilities/round.md',
    'pages/animejs-com/documentation/animation/keyframes.md',
    'pages/animejs-com/documentation/animation/tween-parameters/modifier.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
