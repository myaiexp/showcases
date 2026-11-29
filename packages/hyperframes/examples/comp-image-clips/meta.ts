// hyperframes example: Image clips
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Image clips",
  summary:
    "Three <img class=\"clip\"> pictures, drawn on a canvas in main.ts and handed over as data: URLs through files, play back to back: the first has no data-duration (an image defaults to 3 s) and the next two chain with data-start=\"dusk\" and \"grid\". A Ken Burns push runs on the timeline.",
  section: "Compositions",
  tags: ["<img class=\"clip\">", "data-start=\"clip-id\"", "data-duration", "assets/ paths", "files"],
  docs: ["repo/docs/reference/html-schema.mdx", "repo/docs/concepts/data-attributes.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
