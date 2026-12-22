// Edges that depend on x and y
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 80x1 / 100%;
      background: #000;
      clip-path: @tile.triangle(
        edge: .12 * x * sin(2t);
        gap: .5
      );
    `,
});
