// Grow with noise
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 3 / 100% _2px;
      background: #000;
      clip-path: @shape(
        circle;
        scale: .7;
        grow: @R.t(-.1, .1);
        points: 200;
      );
    `,
    reroll: true,
});
