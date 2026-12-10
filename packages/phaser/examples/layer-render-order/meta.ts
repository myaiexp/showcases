// phaser example: Layer: Render Order and Shared Effects
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layer: Render Order and Shared Effects',
  summary:
    'Three layers collect objects by role. The layers get depths, and one layer gets a shared blend mode and alpha tween, so a whole bucket of objects is faded or added together while each child keeps its own depth.',
  section: 'Groups and Containers',
  tags: ['add.layer', 'setDepth', 'setAlpha', 'setBlendMode', 'layer.add'],
  docs: ['repo/skills/groups-and-containers/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
