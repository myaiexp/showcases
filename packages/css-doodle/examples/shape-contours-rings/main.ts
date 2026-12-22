// Contours: nested rings
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        points: 120;
        r: 1, .75, .5, .25;
        fill-rule: evenodd;
        scale: .9;
      );
    `,
});
