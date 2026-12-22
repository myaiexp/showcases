// rot(p, a): turning the whole plane by a distance-dependent angle
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @pattern(
      p: rot(pos, 7 * length(pos) - t);
      fill: match(fract(p.x * 8) < .5, #fca311, #14213d);
    );
  `,
  say: "Plain vertical stripes, twisted by rot()",
  backdrop: false,
});
