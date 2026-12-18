// animejs showcase: Orrery
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Orrery',
  summary:
    'A clockwork orrery in brass: six planets ride elliptical orbits in their true period ratios, three carry moons, and meshing gears and a year dial turn with them. One master timeline is the drive, so you can drag a planet or the dial hand to scrub time, ease the speed through reverse, and click a planet to fly the view to it for its plate.',
  tags: ['createTimeline', 'createMotionPath', 'createDrawable', 'animate', 'createTimer', 'stagger', 'createScope', 'utils.clamp', 'utils.set'],
  docs: [
    'pages/animejs-com/documentation/timeline.md',
    'pages/animejs-com/documentation/svg/createmotionpath.md',
    'pages/animejs-com/documentation/svg/createdrawable.md',
    'pages/animejs-com/documentation/animation.md',
    'pages/animejs-com/documentation/timer.md',
    'pages/animejs-com/documentation/utilities/stagger.md',
    'pages/animejs-com/documentation/scope.md',
    'pages/animejs-com/documentation/utilities/clamp.md',
    'pages/animejs-com/documentation/utilities/set.md',
  ],
  added: '2026-12-18',
});
