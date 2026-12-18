// billboard-js example: Team Radar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Team Radar',
  summary:
    'Three players rated on six skills, drawn as overlapping polygons on a radar with four levels; chart.focus() picks one player at a time and dims the others.',
  section: 'Highlights',
  tags: ['radar', 'radar.axis.max', 'radar.level.depth', 'radar.direction.clockwise', 'data.x', 'focus', 'revert'],
  docs: [
    'repo/src/config/Options/shape/radar.ts',
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/focus.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
