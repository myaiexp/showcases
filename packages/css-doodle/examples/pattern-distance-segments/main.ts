// segment(p, a, b): string art from lines
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
  code: `
    @grid: 1 / 100%;
    @content: @pattern(
      m: 2 + .2t;
      fill: #fff;
      repeat(90 as k) {
        p: .45 * vec2(cos(k * π / 45), sin(k * π / 45));
        q: .45 * vec2(cos(k * m * π / 45), sin(k * m * π / 45));
        fill: #000, shape(segment(pos, p, q), .008);
      }
    );
  `,
  say: "Point k joins point k × m",
  backdrop: false,
});
