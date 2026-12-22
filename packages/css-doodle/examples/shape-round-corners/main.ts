// Round corners
import { doodleExample } from '../../shared/doodle-example.ts';

export default doodleExample({
    code: `
      @grid: 3 / 100% _2px;
      background: #000;
      clip-path: @shape(
        triangle;
        round: @pn(0, .05, .1, .15, .2, .3, .4, .5, .6);
      );
    `,
});
