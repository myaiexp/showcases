// A crescent by subtraction
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        subtract {
          circle;
          circle { scale: .9; move: .45 .135 }
        }
      );
    `,
});
