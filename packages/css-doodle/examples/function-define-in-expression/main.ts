// --wave(v) drives scale and opacity from @x and @y
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 9 / 100%;
      --wave(v): $(sin(v / 1.5) / 2 + .5);
      background: #000;
      border-radius: 50%;
      scale: $wave(@x);
      opacity: $wave(@y);
    `,
    say: "scale: $wave(@x); opacity: $wave(@y)",
});
