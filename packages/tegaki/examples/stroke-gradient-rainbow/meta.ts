// tegaki example: Stroke Rainbow Saturation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stroke Rainbow Saturation",
  summary:
    "With no colors, strokeGradientPlugin runs a rainbow along each stroke, each glyph starting at its own hue. saturation and lightness, in percent, turn it from neon to pastel to a muted dusk.",
  section: "Style plugins",
  tags: ["strokeGradientPlugin","saturation","lightness"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
