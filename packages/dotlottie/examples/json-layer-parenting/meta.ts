// dotlottie example: Parenting layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parenting layers',
  summary:
    'A layer with `parent: <ind>` inherits its parent\'s transform, except opacity. A null layer (`ty: 3`) is the classic controller: here it swings, a bar hangs from it, and a second bar hangs from the first, so a single rotation moves the whole chain while each child adds its own swing.',
  section: 'Lottie JSON',
  tags: ['parent', 'ind', 'ty 3', 'null layer', 'ty 4'],
  docs: [
    'repo/docs/layers.md',
    'pages/docs-lottiefiles-com/en/format/lottie-json/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
