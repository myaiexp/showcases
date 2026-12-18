// melonjs example: Arcade attract mode: stages, transitions, gradient text and a CRT
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade attract mode: stages, transitions, gradient text and a CRT',
  summary:
    'A title screen and a high-score screen are two Stage subclasses swapped by state.change on an engine timer, each change wearing a different state.transition: a white fade, a star-shaped Polygon mask, and the pixelate shader. The title is a Text filled with a Gradient, the scores type in with visibleRatio tweens, and a ScanlineEffect on the camera gives the CRT.',
  section: 'Highlights',
  tags: ['Stage', 'state.set', 'state.change', 'state.transition', 'Polygon', 'Text', 'createLinearGradient', 'visibleRatio', 'Tween', 'ScanlineEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-ui-and-text/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
