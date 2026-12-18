// animejs showcase: Tower Stacker
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Tower Stacker',
  summary:
    'A tap-timing stacking game in CSS 3D. An alternating looping animation slides each block, slices fall on a gravity ease from a pooled set, the camera eases up, and a miss collapses the tower in a staggered tumble.',
  tags: ['animate', 'createTimeline', 'createTimer', 'stagger', 'utils.round', 'modifier', 'loop', 'alternate', 'ease', 'keyframes', 'function-based values'],
  docs: [
    'pages/animejs-com/documentation/animation/animation-playback-settings/alternate.md',
    'pages/animejs-com/documentation/animation/animation-playback-settings/loop.md',
    'pages/animejs-com/documentation/animation/tween-parameters/modifier.md',
    'pages/animejs-com/documentation/animation/tween-parameters/ease.md',
    'pages/animejs-com/documentation/animation/keyframes.md',
    'pages/animejs-com/documentation/timeline/add-animations.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/timer.md',
    'pages/animejs-com/documentation/utilities/clamp.md',
    'pages/animejs-com/documentation/utilities/random.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/utilities/round.md',
  ],
  added: '2026-12-18',
});
