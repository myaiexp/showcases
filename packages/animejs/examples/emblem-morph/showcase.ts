// animejs showcase: Emblem Morph
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Emblem Morph',
  summary:
    'Six crests for imaginary orders, generated in code as SVG. Each draws its line work stroke by stroke, blooms its fills, then morphs into the next: glyph and rings reshape, rays and dots re-stagger, the palette and the engraved title change with it. Rings counter-rotate forever; hover tilts the seal and a drag spins the rings, which spring back on release.',
  tags: [
    'svg.createDrawable',
    'svg.morphTo',
    'createTimeline',
    'stagger',
    'scrambleText',
    'createAnimatable',
    'CSS variables',
    'createScope',
  ],
  docs: [
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/svg/morphto.md',
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/text/scrambletext.md',
    'pages/animejs-com/documentation/text/scrambletext/scrambletext-parameters/chars.md',
'pages/animejs-com/documentation/text/scrambletext/scrambletext-parameters/revealrate.md',
'pages/animejs-com/documentation/text/scrambletext/scrambletext-parameters/cursor.md',
    'pages/animejs-com/documentation/animatable.md',
    'pages/animejs-com/documentation/animatable/animatable-methods/setters.md',
    'pages/animejs-com/documentation/animatable/animatable-settings/unit.md',
    'pages/animejs-com/documentation/animation/animatable-properties/css-variables.md',
    'pages/animejs-com/documentation/animation/animatable-properties/svg-attributes.md',
    'pages/animejs-com/documentation/scope.md',
  ],
  added: '2026-12-18',
});
