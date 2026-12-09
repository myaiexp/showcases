// tsparticles example: Trail plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trail plugin',
  summary:
    'The trail plugin paints a translucent layer each frame instead of clearing the canvas, so moving particles leave fading trails whose length is set by length.',
  section: 'Plugins',
  tags: ['trail.enable', 'trail.length', 'trail.fill.color'],
  docs: ['repo/markdown/Options/Plugins/Trail.md', 'repo/plugins/trail/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
