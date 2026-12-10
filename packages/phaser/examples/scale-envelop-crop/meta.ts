// phaser example: ENVELOP scale mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ENVELOP scale mode',
  summary:
    'ENVELOP scales the canvas to cover its whole parent, keeping the aspect ratio, so the edges that do not fit are cropped. The box is tall and narrow so the cropping is obvious, and the markers on the frame\'s edges show what is lost.',
  section: 'Scale',
  tags: ['Scale.ENVELOP', 'scale.displaySize', 'scale.getViewPort', 'autoCenter'],
  docs: ['repo/skills/scale-and-responsive/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
