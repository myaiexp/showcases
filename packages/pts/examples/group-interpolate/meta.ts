// pts example: Group Interpolate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Interpolate',
  summary:
    'A wavy path of six Pts with dots sliding along it. Each dot is path.interpolate(t) for a different t, so they stay evenly spread along the whole polyline.',
  section: 'Group',
  tags: ['Group.interpolate', 'Num.cycle'],
  docs: ['repo/guide/md/_0300_Group.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
