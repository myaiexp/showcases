// raylib example: Game of Life
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Game of Life',
  summary: 'The Conway automaton on a 200x112 torus, stepped into a Color buffer with a fading heat trail and an age gradient, uploaded each step with UpdateTexture and drawn four times larger with point filtering. Paint cells with the mouse or stamp gliders.',
  section: 'Textures',
  tags: ['UpdateTexture', 'TEXTURE_FILTER_POINT', 'DrawTexturePro', 'ColorFromHSV', 'GetMouseDelta', 'GenImageColor'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
