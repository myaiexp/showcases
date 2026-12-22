// The 2D distances in 3D: a bent tube from arc()
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @scene(
      sdf {
        d: length(vec2(arc(p.xy, .5, 0, 1.5π), p.z)) - .08;
        fill: #f06;
      }
      view: 20t 30;
    );
  `,
  say: "arc() measures in the plane; p.z thickens it into a tube",
  backdrop: false,
});
