// Cube faces
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 90x1 / 100%;
      background: oklch(calc(1 - @tile.k * .22) .05 250);
      clip-path: @tile.cube();
    `,
});
