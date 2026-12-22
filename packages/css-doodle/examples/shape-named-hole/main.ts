// Naming a shape with #id
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        circle#hole { scale: .2 }
        subtract {
          circle;
          #hole { move: .5 0 }
        }
      );
    `,
});
