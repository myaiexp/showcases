// animejs showcase: Pointer Rope
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Pointer Rope',
  summary:
    'A bioluminescent sea creature built from forty chained animatables: each point eases toward the one ahead, so it trails, whips and coils behind your pointer, pulses light down its body on a click and wanders by itself when left alone.',
  tags: ['createAnimatable', 'createTimer', 'animate', 'stagger', 'createScope', 'utils.clamp'],
  docs: [
    'pages/animejs-com/documentation/animatable.md',
    'pages/animejs-com/documentation/animatable/animatable-settings/ease.md',
    'pages/animejs-com/documentation/animatable/animatable-methods.md',
    'pages/animejs-com/documentation/timer.md',
    'pages/animejs-com/documentation/animation.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/scope.md',
    'pages/animejs-com/documentation/utilities/clamp.md',
  ],
  added: '2026-12-18',
});
