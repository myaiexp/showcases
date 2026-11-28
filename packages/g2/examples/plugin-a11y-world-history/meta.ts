// g2 example: Searchable text with the a11y plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Searchable text with the a11y plugin',
  summary:
    'World civilizations as floating bars with text labels; the g-plugin-a11y Plugin with enableExtractingText mirrors the canvas text into the page so the browser find-in-page can search it.',
  section: 'Plugin',
  tags: ['plugins', 'g-plugin-a11y', 'enableExtractingText', 'interval', 'sortColor'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/plugin/a11y.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
