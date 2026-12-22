// Using an #id before it is defined
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        union {
          #tri { move: -.4 0 }
          #tri { rotate: 180; move: .4 0 }
        }
        polygon#tri { points: 0 .6, .5 -.4, -.5 -.4; scale: .8 }
      );
    `,
});
