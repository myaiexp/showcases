// Copies in a grid: nx and ny
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        circle*3x3 {
          scale: .24;
          move: nx * .6 - 1.2, ny * .6 - 1.2;
        }
      );
    `,
});
