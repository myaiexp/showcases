// Noise outlines with @R.t
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 3 / 100% _2px;
      background: #000;
      clip-path: @shape(
        points: 200;
        r: @R.t(.6, 1);
      );
    `,
    reroll: true,
});
