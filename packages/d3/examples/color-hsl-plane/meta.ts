// d3 example: The HSL plane
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The HSL plane",
  summary: "d3.hsl builds a swatch for every hue and lightness at a given saturation, and formatHex names it. A cursor sweeps the plane; the swatch under it is read back as rgb and hsl channels. The slider sets saturation.",
  section: "d3-color",
  tags: ["hsl","color.formatHex","color.formatHsl","color.rgb","hsl.clamp"],
  docs: ["repo/docs/d3-color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
