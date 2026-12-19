// gsap showcase: Museum Wing
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Museum Wing',
  summary:
    'A walk through the North Wing of an invented museum: three rooms, ten generative paintings, each with its plaque. Scroll and the hall slides sideways; ceiling lights come on as a painting nears, the frames drift against the wall and the plaques read in line by line. A floor plan tracks where you stand and jumps between rooms. Tap a painting to lift it off the wall, full size, and tap again to hang it back.',
  tags: ['ScrollTrigger', 'containerAnimation', 'scrub', 'toggleClass', 'ScrollToPlugin', 'SplitText', 'Flip', 'stagger', 'timeline', 'context'],
  docs: [
    'pages/gsap-com/docs/v3/Plugins/ScrollTrigger.md',
    'pages/gsap-com/docs/v3/Plugins/ScrollTrigger/scroller.md',
    'pages/gsap-com/docs/v3/Plugins/ScrollTrigger/static-create-.md',
    'pages/gsap-com/docs/v3/Plugins/ScrollToPlugin.md',
    'pages/gsap-com/docs/v3/Plugins/SplitText.md',
    'pages/gsap-com/docs/v3/Plugins/SplitText/lines.md',
    'pages/gsap-com/docs/v3/Plugins/SplitText/masks.md',
    'pages/gsap-com/docs/v3/Plugins/Flip.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-getState-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-from-.md',
    'pages/gsap-com/docs/v3/Plugins/Flip/static-killFlipsOf-.md',
    'pages/gsap-com/docs/v3/GSAP/Timeline.md',
  ],
  added: '2026-12-19',
});
