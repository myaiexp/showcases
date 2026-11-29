// hyperframes example: Colour grading presets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour grading presets',
  summary:
    'One painted sunset plays through five clips, each carrying its own data-color-grading preset: warm-daylight, vintage-wash, mono-fade and night-lift against the ungraded original. The grade is a stored attribute on the image, applied in preview and render without touching the file.',
  section: 'Effects',
  tags: ['data-color-grading', 'preset', 'intensity', 'img', 'class=clip'],
  docs: [
    'repo/docs/guides/media-effects.mdx',
    'repo/docs/reference/color-grading.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
