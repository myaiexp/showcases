// melonjs example: Gradient Text Fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gradient Text Fill',
  summary:
    'Text accepts a Gradient built by renderer.createLinearGradient in its fillStyle; the ramp is in the label own bake coordinates and restarts on every line unless gradientPerLine is false.',
  section: 'UI and text',
  tags: ['Text', 'createLinearGradient', 'fillGradient', 'gradientPerLine', 'addColorStop'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-ui-and-text/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
