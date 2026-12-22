// spiral(dx, dy): the index on a square spiral from the center
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @pattern(
      grid: 21;
      fill: hsl(fract(spiral(dx, dy) / 60 - .2t), .8, .55);
    );
  `,
  say: "Cell 0 is the center; the index grows along the spiral",
  backdrop: false,
});
