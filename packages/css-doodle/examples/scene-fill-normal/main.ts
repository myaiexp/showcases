// fill reads normal: color from the surface direction
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @scene(
      box { size: 1; round: .2; fill: .5 + .5 * normal }
      view: 35t 25;
    );
  `,
  say: "Facing right is red, up is green, toward you is blue",
  backdrop: false,
});
