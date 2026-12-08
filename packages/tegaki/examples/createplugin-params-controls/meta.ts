// tegaki example: createPlugin Params and Presets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "createPlugin Params and Presets",
  summary:
    "createPlugin turns a plugin into a factory that describes its own options. The controls here are built by looping over factory.params, the presets come from factory.presets, and a readout shows factory.changed and factory.resolve cleaning up options.",
  section: "Writing plugins",
  tags: ["createPlugin","params","presets","resolve","changed","defaults"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
