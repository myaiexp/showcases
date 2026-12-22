// Comments inside @shape
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 1 / 100%;
      background: #000;
      clip-path: @shape(
        heart;
        // scale: .5 1;   <- try removing the slashes
        rotate: 20;   // lean a little
        scale: .85;
      );
    `,
});
