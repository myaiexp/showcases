// Operator t cuts the corners
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 100x1 / 100% / #222;
      background: @match(@tile.k == 1, #ebbf4d, #e6437d);
      clip-path: @tile.grid(op: t; gap: .8);
    `,
});
