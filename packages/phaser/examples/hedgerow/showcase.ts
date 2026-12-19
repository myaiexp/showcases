// phaser showcase: Hedgerow
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Hedgerow',
  summary:
    'A garden tower defence. Beetles squeeze through the hedge gap and march a winding path toward the vegetable patch. Drag a thorn bush, honey pot or gust flower from the tray onto a plot, tap one to upgrade or sell it, and hold out as the waves grow armoured and fast. Lives and seeds sit in the bar, with a fast-forward button for the slow stretches.',
  // The library APIs this piece composes.
  tags: [
    'Curves.Path',
    'Curves.Spline',
    'Path.getSpacedPoints',
    'PathFollower',
    'Input drag and drop',
    'Zone.setCircleDropZone',
    'Arcade.Group overlap',
    'Container',
    'tweens.add',
    'Clock.timeScale',
    'TweenManager.timeScale',
    'World.timeScale',
    'add.particles',
    'Camera.setViewport',
    'TileSprite',
    'Graphics',
    'createCanvas',
    'Text',
  ],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'repo/skills/curves-and-paths/SKILL.md',
    'repo/skills/input-keyboard-mouse-touch/SKILL.md',
    'repo/skills/physics-arcade/SKILL.md',
    'repo/skills/groups-and-containers/SKILL.md',
    'repo/skills/tweens/SKILL.md',
    'repo/skills/time-and-timers/SKILL.md',
    'repo/skills/particles/SKILL.md',
    'repo/skills/cameras/SKILL.md',
  ],
  added: '2026-12-19',
});
