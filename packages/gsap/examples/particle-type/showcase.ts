// gsap showcase: Particle Type
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Particle Type',
  summary:
    'Generative type on a Pixi canvas: about a thousand glowing particles gather into a word. Type your own, pick how they travel (sweep, bloom, rain, or a Physics2D shatter) and a palette, and push the swarm aside with a finger or the mouse.',
  tags: ['PixiPlugin', 'Physics2DPlugin', 'CustomEase', 'stagger', 'timeline', 'ticker', 'utils.random'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/PixiPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/PixiPlugin/static-registerPIXI-.md',
    'pages/gsap-com/docs/v3/Plugins/Physics2DPlugin.md',
    'pages/gsap-com/docs/v3/Eases/CustomEase.md',
    'pages/gsap-com/resources/getting-started/Staggers.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-ticker.md',
    'pages/gsap-com/docs/v3/GSAP/gsap-killTweensOf-.md',
  ],
  added: '2026-12-19',
});
