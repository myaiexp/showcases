// Morphing two groups
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        points: 120;
        union {
          circle { scale: .5; move: -.3 0 }
          circle { scale: .5; move: .3 0 }
        }
      );
      animation: morph 2.5s ease-in-out infinite alternate;
      @keyframes morph {
        to {
          clip-path: @shape(
            points: 120;
            union {
              circle { scale: .5; move: -.3 .3 }
              circle { scale: .5; move: .3 -.3 }
            }
          );
        }
      }
    `,
});
