// phaser example: Filters: Camera Vignette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filters: Camera Vignette',
  summary:
    'Cameras have filters without enableFilters. An external vignette darkens the edges of a whole scene, and its radius and strength tween so it breathes.',
  section: 'Filters',
  tags: ['cameras.main.filters', 'filters.external', 'addVignette', 'radius', 'strength'],
  docs: ['repo/skills/filters-and-postfx/SKILL.md', 'repo/skills/cameras/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
