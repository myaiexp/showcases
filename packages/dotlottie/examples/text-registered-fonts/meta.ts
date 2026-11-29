// dotlottie example: Registering fonts with DotLottie.registerFont
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Registering fonts with DotLottie.registerFont',
  summary:
    '`DotLottie.registerFont(name, bytes)` gives the player a TrueType or OpenType face, once per page, and a text document uses it by that name. Four open faces are registered here from bytes in the bundle; `registerFont` returns false for WOFF files, so they are unwrapped first.',
  section: 'Text and fonts',
  tags: ['registerFont', 'fonts.list', 'fName', 'text document f'],
  docs: [
    'repo/docs/text.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/packages/web/README.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
