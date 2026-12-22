// A rotate list: two triangles
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        points: 3;
        rotate: 0, 60;
        scale: .9;
      );
    `,
});
