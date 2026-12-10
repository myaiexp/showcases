// crashcat example: Body Pair Validation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Body Pair Validation",
  summary:
    "Red and blue balls fall into a bin; onBodyPairValidate lets different colours collide but makes same-coloured balls pass through each other, so each colour packs into a single lump.",
  section: "Listener",
  tags: ["onBodyPairValidate"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
