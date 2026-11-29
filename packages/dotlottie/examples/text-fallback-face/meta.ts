// dotlottie example: The fallback face for unknown fonts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The fallback face for unknown fonts',
  summary:
    'When a text document names a font nobody registered, the player draws with its built-in fallback face instead of failing. The top line asks for an unknown name, the bottom line for the registered Lora, and both are the same text, size and colour.',
  section: 'Text and fonts',
  tags: ['registerFont', 'fallback font', 'text document f', 'fonts.list'],
  docs: [
    'repo/docs/text.md',
    'repo/packages/web/README.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
