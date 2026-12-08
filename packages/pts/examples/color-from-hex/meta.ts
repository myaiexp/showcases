// pts example: Color From Hex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color From Hex',
  summary:
    'Color.fromHex turns a hex string into a Color, which is read back as hex, rgb() and rgba() strings and converted with RGBtoHSL and RGBtoLCH. Type any hex in the box.',
  section: 'Color',
  tags: ['Color.fromHex', 'Color.hex', 'Color.rgb', 'Color.rgba', 'Color.RGBtoHSL', 'Color.RGBtoLCH'],
  docs: ['repo/docs.md', 'repo/src/Color.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
