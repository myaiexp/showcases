// gsap showcase: Robot Puppet
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Robot Puppet',
  summary:
    'Moxie, a small workshop robot you can play with. It breathes, blinks and flicks its antenna on its own; tap it to tickle it, or send it into a wave, a bouncing jump, a dance, a nap or a think. Its eyes follow your pointer and it talks in a typed speech bubble.',
  tags: ['keyframes', 'timeline', 'CustomWiggle', 'CustomBounce', 'MorphSVG', 'MotionPath', 'quickTo', 'TextPlugin', 'svgOrigin', 'stagger'],
  docs: [
    'pages/gsap-com/resources/keyframes.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/CorePlugins/CSS.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-quickTo-.md',
    'pages/gsap-com/docs/v3/Eases/CustomWiggle.md',
    'pages/gsap-com/docs/v3/Eases/CustomBounce.md',
    'pages/gsap-com/docs/v3/Plugins/MorphSVGPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/MotionPathPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/TextPlugin.md',
  ],
  added: '2026-12-19',
});
