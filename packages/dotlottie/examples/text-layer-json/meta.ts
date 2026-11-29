// dotlottie example: A text layer in Lottie JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A text layer in Lottie JSON',
  summary:
    'A text layer (`ty: 5`) has no shapes: its `t.d.k[0].s` is a text document with the string `t`, font name `f`, size `s`, fill `fc`, justify `j`, tracking `tr` and line height `lh`, and `fonts.list` names the faces. Newlines are written \\\\r. No font is registered here, so the player draws its built-in fallback face.',
  section: 'Text and fonts',
  tags: ['ty 5', 't.d', 'text document', 'fonts.list', 'fName', 'j', 'tr', 'lh'],
  docs: [
    'repo/docs/text.md',
    'repo/docs/layers.md',
    'pages/docs-lottiefiles-com/en/format/lottie-json/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
