// phaser example: Step values: SetX, IncAlpha, Rotate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Step values: SetX, IncAlpha, Rotate',
  summary:
    'The step argument adds a growing offset per item, so one call makes a ramp. A row of bars gets SetX and SetScale with a step, Rotate adds a growing spin each frame, and IncAlpha fades them unevenly.',
  section: 'Actions',
  tags: ['Actions.SetX', 'SetY', 'IncAlpha', 'Rotate', 'SetScale', 'step'],
  docs: ['repo/skills/actions-and-utilities/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
