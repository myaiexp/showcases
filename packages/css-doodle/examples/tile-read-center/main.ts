// Colour from the piece's centre
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 60x1 / 100%;
      background: color-mix(in oklch, #264653 @tile.y, #e9c46a);
      clip-path: @tile.voronoi(gap: 1);
    `,
    reroll: true,
});
