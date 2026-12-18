// animejs showcase: Line Landscape
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Line Landscape',
  summary:
    'A landscape drawn the way a pen plotter would: five layered ranges of ridge lines, contours and hatching with depth-faded weight, concentric-stroke sun, a rippled lake, clouds and birds, all generated from a seed. It plots itself back to front, then a new seed morphs the terrain while the sun slides and the paper shifts between dawn, noon, dusk and night. Move or drag for parallax; keys and a time-of-day selector steer it.',
  tags: [
    'svg.createDrawable',
    'svg.morphTo',
    'createTimeline',
    'createAnimatable',
    'utils.createSeededRandom',
    'CSS variables',
    'createScope',
  ],
  docs: [
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/svg/morphto.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/animation.md',
    'pages/animejs-com/documentation/animation/animation-playback-settings/loop.md',
    'pages/animejs-com/documentation/animation/animation-playback-settings/alternate.md',
    'pages/animejs-com/documentation/animatable.md',
    'pages/animejs-com/documentation/utilities/createseededrandom.md',
    'pages/animejs-com/documentation/utilities/set.md',
    'pages/animejs-com/documentation/animation/animatable-properties/css-variables.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
