// g2 example: groupColor: one stacked bar of shares
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "groupColor: one stacked bar of shares",
  summary:
    'Penguins counted by sex into a single 100% bar. groupColor groups by the color channel, stackY lines the groups up and normalizeY scales them to one.',
  section: "Transform",
  tags: ['groupColor', 'stackY', 'normalizeY', 'transpose', 'count'],
  docs: [
    'repo/site/docs/manual/core/transform/groupColor.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
    'repo/site/docs/manual/core/transform/normalizeY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
