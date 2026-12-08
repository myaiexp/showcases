// melonjs example: Camera effects: shake, fadeIn and fadeOut
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Camera effects: shake, fadeIn and fadeOut',
  summary:
    'shake takes an intensity and a duration, and a second shake is ignored until the first ends unless forced. fadeIn takes the screen to a colour and fadeOut brings it back, so a fade-and-return needs the callback.',
  section: 'Camera and drawing',
  tags: ['viewport.shake', 'viewport.fadeIn', 'viewport.fadeOut', 'ShakeEffect', 'FadeEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
