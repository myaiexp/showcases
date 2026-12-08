// melonjs example: NineSliceSprite: a panel that stretches without distorting its corners
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'NineSliceSprite: a panel that stretches without distorting its corners',
  summary:
    'A 48x48 framed image becomes a panel of any size: the 12px corners stay unscaled while the edges and middle stretch. insetx and insety are lowercase, and width and height are mandatory.',
  section: 'Sprites and animation',
  tags: ['NineSliceSprite', 'insetx', 'insety', 'width', 'height'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
