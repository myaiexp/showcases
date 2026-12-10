// phaser example: CaptureFrame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CaptureFrame',
  summary:
    'A CaptureFrame game object saves everything drawn before it to a texture. A second image shows that texture as a tinted picture in picture with a filter, and it stays live as the scene moves.',
  section: 'v4 Rendering',
  tags: ['add.captureFrame', 'setForceComposite', 'enableFilters', 'addColorMatrix'],
  docs: ['repo/skills/v4-new-features/SKILL.md', 'repo/skills/filters-and-postfx/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
