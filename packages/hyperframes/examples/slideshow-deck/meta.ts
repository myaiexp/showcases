// hyperframes example: A deck with reveals and notes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A deck with reveals and notes',
  summary:
    'A <hyperframes-slideshow> wraps the player and a JSON island (type application/hyperframes-slideshow+json). Its slides name scene compositions, so each slide spans its scene’s window; slide two lists fragments at 3 s and 4 s, so Next reveals its points one at a time instead of playing through. Each slide carries speaker notes for presenter mode.',
  section: 'Slideshow',
  tags: ['hyperframes-slideshow', 'application/hyperframes-slideshow+json', 'slides', 'sceneId', 'fragments', 'notes'],
  docs: ['repo/docs/guides/slideshow.mdx', 'repo/docs/concepts/compositions.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
