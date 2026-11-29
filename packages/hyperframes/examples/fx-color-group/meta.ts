// hyperframes example: Colour group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour group',
  summary:
    'An hf-color-group element holds a vintage-wash grade once, and three pictures join it with data-color-group. The third carries its own data-color-grading, which wins over the group, so it renders mono-fade while the other two share the lane\'s grade.',
  section: 'Effects',
  tags: ['hf-color-group', 'data-color-group', 'data-color-grading', 'override'],
  docs: [
    'repo/docs/reference/color-grading.mdx',
    'repo/docs/guides/media-effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
